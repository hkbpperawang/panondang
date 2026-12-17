use panondang_core::{CataloguePack, LiveState, Schedule};
use std::fs;
use std::path::PathBuf;
use std::sync::Mutex;
use tauri::{AppHandle, Emitter, Manager, State, WebviewUrl, WebviewWindowBuilder};

#[derive(Default)]
struct LiveStore(Mutex<Option<LiveState>>);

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
    if !path.exists() {
        return Ok(None);
    }
    fs::read_to_string(&path)
        .map(Some)
        .map_err(|error| format!("State lokal tidak dapat dibaca: {error}"))
}

/// Simpan state lokal gereja secara atomik.
///
/// State tidak pernah dikirim ke server proyek. Berkas ini berada di folder
/// data aplikasi pada PC gereja.
#[tauri::command]
fn save_state(app: AppHandle, state_json: String) -> Result<(), String> {
    let value: serde_json::Value = serde_json::from_str(&state_json)
        .map_err(|error| format!("State tidak valid: {error}"))?;

    if let Some(schedule_value) = value.get("schedule") {
        let schedule: Schedule = serde_json::from_value(schedule_value.clone())
            .map_err(|error| format!("Schedule tidak valid: {error}"))?;
        schedule.validate()?;
    }

    let path = state_file(&app)?;
    let temporary = path.with_extension("json.tmp");
    fs::write(&temporary, state_json)
        .map_err(|error| format!("State lokal tidak dapat ditulis: {error}"))?;
    fs::rename(&temporary, &path)
        .map_err(|error| format!("State lokal tidak dapat disimpan: {error}"))
}

/// Muat paket katalog lagu yang sebelumnya diimpor ke PC gereja.
#[tauri::command]
fn load_catalogue(app: AppHandle) -> Result<Option<String>, String> {
    let path = catalogue_file(&app)?;
    if !path.exists() {
        return Ok(None);
    }
    fs::read_to_string(&path)
        .map(Some)
        .map_err(|error| format!("Katalog lagu tidak dapat dibaca: {error}"))
}

/// Simpan paket katalog lagu secara lokal setelah divalidasi.
#[tauri::command]
fn save_catalogue(app: AppHandle, catalogue_json: String) -> Result<usize, String> {
    let pack: CataloguePack = serde_json::from_str(&catalogue_json)
        .map_err(|error| format!("Paket katalog tidak valid: {error}"))?;
    pack.validate()?;
    let count = pack.song_count();

    let path = catalogue_file(&app)?;
    let temporary = path.with_extension("json.tmp");
    fs::write(&temporary, catalogue_json)
        .map_err(|error| format!("Katalog lagu tidak dapat ditulis: {error}"))?;
    fs::rename(&temporary, &path)
        .map_err(|error| format!("Katalog lagu tidak dapat disimpan: {error}"))?;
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

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(LiveStore::default())
        .invoke_handler(tauri::generate_handler![
            load_state,
            save_state,
            load_catalogue,
            save_catalogue,
            open_output,
            publish_live,
            get_live
        ])
        .run(tauri::generate_context!())
        .expect("Panondang gagal dijalankan");
}
