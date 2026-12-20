use panondang_core::{CataloguePack, LiveState, Schedule};
use std::fs;
use std::io::Write;
use std::path::PathBuf;
use std::sync::Mutex;
use tauri::{AppHandle, Emitter, Manager, State, WebviewUrl, WebviewWindowBuilder};
#[cfg(desktop)]
use tauri_plugin_updater::UpdaterExt;

#[derive(Default)]
struct LiveStore(Mutex<Option<LiveState>>);

/// Batas berkas lokal (state + media data URL, paket katalog).
const MAX_LOCAL_FILE_BYTES: u64 = 64 * 1024 * 1024;

fn check_size(json: &str, what: &str) -> Result<(), String> {
    if json.len() as u64 > MAX_LOCAL_FILE_BYTES {
        return Err(format!("{what} terlalu besar"));
    }
    Ok(())
}

fn read_limited(path: &PathBuf, what: &str) -> Result<Option<String>, String> {
    if !path.exists() {
        return Ok(None);
    }
    let size = fs::metadata(path)
        .map_err(|error| format!("{what} tidak dapat dibaca: {error}"))?
        .len();
    if size > MAX_LOCAL_FILE_BYTES {
        return Err(format!("{what} terlalu besar"));
    }
    fs::read_to_string(path)
        .map(Some)
        .map_err(|error| format!("{what} tidak dapat dibaca: {error}"))
}

/// Tulis atomik: berkas sementara + fsync + rename, supaya mati listrik
/// di tengah simpan tidak merusak data gereja yang lama.
fn write_atomic(path: &PathBuf, contents: &str, what: &str) -> Result<(), String> {
    let temporary = path.with_extension("json.tmp");
    {
        let mut file = fs::File::create(&temporary)
            .map_err(|error| format!("{what} tidak dapat ditulis: {error}"))?;
        file.write_all(contents.as_bytes())
            .map_err(|error| format!("{what} tidak dapat ditulis: {error}"))?;
        file.sync_all()
            .map_err(|error| format!("{what} tidak dapat ditulis: {error}"))?;
    }
    fs::rename(&temporary, path).map_err(|error| format!("{what} tidak dapat disimpan: {error}"))
}

fn catalogue_file(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|error| format!("Folder data aplikasi tidak ditemukan: {error}"))?;
    fs::create_dir_all(&dir)
        .map_err(|error| format!("Folder data aplikasi tidak dapat dibuat: {error}"))?;
    Ok(dir.join("catalogue.json"))
}

fn state_file(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|error| format!("Folder data aplikasi tidak ditemukan: {error}"))?;
    fs::create_dir_all(&dir)
        .map_err(|error| format!("Folder data aplikasi tidak dapat dibuat: {error}"))?;
    Ok(dir.join("state.json"))
}

/// Muat seluruh state lokal gereja. `None` berarti ini pemakaian pertama.
#[tauri::command]
fn load_state(app: AppHandle) -> Result<Option<String>, String> {
    let path = state_file(&app)?;
    read_limited(&path, "State lokal")
}

/// Simpan state lokal gereja secara atomik.
///
/// State tidak pernah dikirim ke server proyek. Berkas ini berada di folder
/// data aplikasi pada PC gereja.
#[tauri::command]
fn save_state(app: AppHandle, state_json: String) -> Result<(), String> {
    check_size(&state_json, "State lokal")?;
    let value: serde_json::Value = serde_json::from_str(&state_json)
        .map_err(|error| format!("State tidak valid: {error}"))?;

    if let Some(schedule_value) = value.get("schedule") {
        let schedule: Schedule = serde_json::from_value(schedule_value.clone())
            .map_err(|error| format!("Schedule tidak valid: {error}"))?;
        schedule.validate()?;
    }

    let path = state_file(&app)?;
    write_atomic(&path, &state_json, "State lokal")
}

/// Muat paket katalog lagu yang sebelumnya diimpor ke PC gereja.
#[tauri::command]
fn load_catalogue(app: AppHandle) -> Result<Option<String>, String> {
    let path = catalogue_file(&app)?;
    read_limited(&path, "Katalog lagu")
}

/// Simpan paket katalog lagu secara lokal setelah divalidasi.
#[tauri::command]
fn save_catalogue(app: AppHandle, catalogue_json: String) -> Result<usize, String> {
    check_size(&catalogue_json, "Paket katalog")?;
    let pack: CataloguePack = serde_json::from_str(&catalogue_json)
        .map_err(|error| format!("Paket katalog tidak valid: {error}"))?;
    pack.validate()?;
    let count = pack.song_count();

    let path = catalogue_file(&app)?;
    write_atomic(&path, &catalogue_json, "Katalog lagu")?;
    Ok(count)
}

/// Buka atau fokuskan jendela output proyektor.
#[tauri::command]
fn open_output(app: AppHandle) -> Result<(), String> {
    if let Some(window) = app.get_webview_window("output") {
        window
            .show()
            .map_err(|error| format!("Jendela output tidak dapat ditampilkan: {error}"))?;
        window
            .set_focus()
            .map_err(|error| format!("Jendela output tidak dapat difokuskan: {error}"))?;
        return Ok(());
    }

    WebviewWindowBuilder::new(&app, "output", WebviewUrl::App("output.html".into()))
        .title("Panondang — Output Proyektor")
        .inner_size(1280.0, 720.0)
        .min_inner_size(640.0, 360.0)
        .build()
        .map_err(|error| format!("Jendela output tidak dapat dibuat: {error}"))?;
    Ok(())
}

/// Kirim tampilan live dari operator ke jendela output.
#[tauri::command]
fn publish_live(
    app: AppHandle,
    store: State<'_, LiveStore>,
    live: LiveState,
) -> Result<(), String> {
    live.validate()?;
    {
        let mut current = store
            .0
            .lock()
            .map_err(|_| "State live sedang terkunci".to_string())?;
        *current = Some(live.clone());
    }

    if let Some(window) = app.get_webview_window("output") {
        window
            .emit("live-state", live)
            .map_err(|error| format!("Tampilan live tidak dapat dikirim: {error}"))?;
    }
    Ok(())
}

/// Ambil tampilan live terakhir, dipakai jendela output saat pertama dibuka.
#[tauri::command]
fn get_live(store: State<'_, LiveStore>) -> Result<Option<LiveState>, String> {
    let current = store
        .0
        .lock()
        .map_err(|_| "State live sedang terkunci".to_string())?;
    Ok(current.clone())
}


/// Cek update Panondang dari endpoint rilis publik.
///
/// Mengembalikan versi baru bila tersedia, atau `None` bila sudah terbaru.
/// Unduhan diverifikasi tanda tangannya oleh plugin updater sebelum dipasang.
#[cfg(desktop)]
#[tauri::command]
async fn check_update(app: AppHandle) -> Result<Option<String>, String> {
    let updater = app
        .updater()
        .map_err(|error| format!("Updater tidak dapat disiapkan: {error}"))?;
    let update = updater
        .check()
        .await
        .map_err(|error| format!("Cek update gagal: {error}"))?;
    Ok(update.map(|update| update.version))
}

#[cfg(not(desktop))]
#[tauri::command]
async fn check_update(_app: AppHandle) -> Result<Option<String>, String> {
    Ok(None)
}

/// Unduh dan pasang update terbaru, lalu restart aplikasi.
#[cfg(desktop)]
#[tauri::command]
async fn install_update(app: AppHandle) -> Result<String, String> {
    let updater = app
        .updater()
        .map_err(|error| format!("Updater tidak dapat disiapkan: {error}"))?;
    let update = updater
        .check()
        .await
        .map_err(|error| format!("Cek update gagal: {error}"))?
        .ok_or_else(|| "Panondang sudah versi terbaru".to_string())?;
    let version = update.version.clone();
    update
        .download_and_install(|_, _| {}, || {})
        .await
        .map_err(|error| format!("Update gagal dipasang: {error}"))?;
    app.restart();
    #[allow(unreachable_code)]
    Ok(version)
}

#[cfg(not(desktop))]
#[tauri::command]
async fn install_update(_app: AppHandle) -> Result<String, String> {
    Err("Update dalam aplikasi hanya untuk desktop".to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let mut builder = tauri::Builder::default()
        .plugin(tauri_plugin_process::init())
        .manage(LiveStore::default());
    #[cfg(desktop)]
    {
        builder = builder.plugin(tauri_plugin_updater::Builder::new().build());
    }
    builder
        .invoke_handler(tauri::generate_handler![
            load_state,
            save_state,
            load_catalogue,
            save_catalogue,
            open_output,
            publish_live,
            get_live,
            check_update,
            install_update
        ])
        .run(tauri::generate_context!())
        .expect("Panondang gagal dijalankan");
}
