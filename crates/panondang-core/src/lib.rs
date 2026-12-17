//! Inti data Panondang.
//!
//! Crate ini sengaja tidak bergantung pada Tauri atau sistem operasi, supaya
//! aturan schedule dan override lokal dapat diuji cepat di mana saja.

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Slide {
    pub label: String,
    pub text: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ScheduleItem {
    pub id: String,
    pub kind: String,
    pub title: String,
    pub slides: Vec<Slide>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Schedule {
    pub name: String,
    pub items: Vec<ScheduleItem>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum LiveMode {
    Slide,
    Black,
    Logo,
    Input,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LiveState {
    pub mode: LiveMode,
    pub item_index: usize,
    pub slide_index: usize,
    pub kind: String,
    pub title: String,
    pub label: String,
    pub text: String,
    pub church_name: String,
    pub theme: String,
    pub font_scale: u16,
    #[serde(default)]
    pub media_type: Option<String>,
    #[serde(default)]
    pub media_data: Option<String>,
    #[serde(default)]
    pub input_device_id: Option<String>,
}

impl Schedule {
    /// Jumlah seluruh slide dari semua item.
    pub fn slide_count(&self) -> usize {
        self.items.iter().map(|item| item.slides.len()).sum()
    }

    /// Posisi berikutnya dalam urutan ibadah, atau `None` bila sudah terakhir.
    pub fn next_position(&self, item_index: usize, slide_index: usize) -> Option<(usize, usize)> {
        let item = self.items.get(item_index)?;
        if slide_index + 1 < item.slides.len() {
            return Some((item_index, slide_index + 1));
        }
        let next_item = item_index + 1;
        if self
            .items
            .get(next_item)
            .is_some_and(|next| !next.slides.is_empty())
        {
            return Some((next_item, 0));
        }
        None
    }

    /// Posisi sebelumnya dalam urutan ibadah, atau `None` bila sudah pertama.
    pub fn previous_position(
        &self,
        item_index: usize,
        slide_index: usize,
    ) -> Option<(usize, usize)> {
        if slide_index > 0 {
            return Some((item_index, slide_index - 1));
        }
        if item_index == 0 {
            return None;
        }
        let previous_item = item_index - 1;
        let last_slide = self.items.get(previous_item)?.slides.len().checked_sub(1)?;
        Some((previous_item, last_slide))
    }

    /// Periksa schedule sebelum disimpan atau ditampilkan.
    pub fn validate(&self) -> Result<(), String> {
        if self.name.trim().is_empty() {
            return Err("Nama schedule tidak boleh kosong".to_string());
        }
        if self.items.is_empty() {
            return Err("Schedule harus memiliki minimal satu item".to_string());
        }
        for item in &self.items {
            if item.id.trim().is_empty() || item.title.trim().is_empty() {
                return Err("Setiap item harus memiliki id dan judul".to_string());
            }
            if item.slides.is_empty() {
                return Err(format!("Item '{}' belum memiliki slide", item.title));
            }
            for slide in &item.slides {
                if slide.text.trim().is_empty() {
                    return Err(format!(
                        "Slide '{}' pada item '{}' masih kosong",
                        slide.label, item.title
                    ));
                }
            }
        }
        Ok(())
    }
}

/// Gabungkan item katalog default dengan suntingan lokal gereja.
///
/// Katalog bersifat read-only. Bila gereja menyunting item katalog, suntingan
/// disimpan sebagai override lokal dan selalu menang atas katalog, termasuk
/// setelah katalog diperbarui.
pub fn apply_local_override(
    catalogue_item: &ScheduleItem,
    local_override: Option<&ScheduleItem>,
) -> ScheduleItem {
    local_override.cloned().unwrap_or_else(|| catalogue_item.clone())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn sample_schedule() -> Schedule {
        Schedule {
            name: "Ibadah Minggu".to_string(),
            items: vec![
                ScheduleItem {
                    id: "pembuka".to_string(),
                    kind: "Pembuka".to_string(),
                    title: "Selamat Datang".to_string(),
                    slides: vec![Slide {
                        label: "Sampul".to_string(),
                        text: "Selamat Datang".to_string(),
                    }],
                },
                ScheduleItem {
                    id: "lagu-1".to_string(),
                    kind: "Lagu".to_string(),
                    title: "Nyanyian Contoh".to_string(),
                    slides: vec![
                        Slide {
                            label: "Bait 1".to_string(),
                            text: "Bait pertama".to_string(),
                        },
                        Slide {
                            label: "Bait 2".to_string(),
                            text: "Bait kedua".to_string(),
                        },
                    ],
                },
            ],
        }
    }

    #[test]
    fn navigates_across_items() {
        let schedule = sample_schedule();
        assert_eq!(schedule.slide_count(), 3);
        assert_eq!(schedule.next_position(0, 0), Some((1, 0)));
        assert_eq!(schedule.next_position(1, 0), Some((1, 1)));
        assert_eq!(schedule.next_position(1, 1), None);
        assert_eq!(schedule.previous_position(1, 0), Some((0, 0)));
        assert_eq!(schedule.previous_position(0, 0), None);
    }

    #[test]
    fn validates_schedule() {
        assert!(sample_schedule().validate().is_ok());

        let mut empty = sample_schedule();
        empty.items.clear();
        assert!(empty.validate().is_err());
    }

    #[test]
    fn local_override_wins_over_catalogue() {
        let schedule = sample_schedule();
        let catalogue = &schedule.items[1];
        let mut edited = catalogue.clone();
        edited.slides[0].text = "Suntingan gereja lokal".to_string();

        let merged = apply_local_override(catalogue, Some(&edited));
        assert_eq!(merged.slides[0].text, "Suntingan gereja lokal");

        let original = apply_local_override(catalogue, None);
        assert_eq!(original.slides[0].text, "Bait pertama");
    }

    #[test]
    fn schedule_round_trips_through_json() {
        let schedule = sample_schedule();
        let json = serde_json::to_string(&schedule).expect("serialize");
        let restored: Schedule = serde_json::from_str(&json).expect("deserialize");
        assert_eq!(restored, schedule);
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CatalogueVerse {
    #[serde(rename = "type")]
    pub verse_type: String,
    pub label: Option<String>,
    pub number: Option<String>,
    pub lines: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CatalogueSong {
    pub id: String,
    pub number: String,
    pub title: String,
    pub original_title: Option<String>,
    pub key: Option<String>,
    pub verses: Vec<CatalogueVerse>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CatalogueCollection {
    pub id: String,
    pub name: String,
    pub short: String,
    pub language: String,
    pub songs: Vec<CatalogueSong>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CataloguePack {
    pub format: String,
    pub version: u32,
    pub name: String,
    pub generated_at: String,
    pub source: String,
    pub collections: Vec<CatalogueCollection>,
}

impl CataloguePack {
    pub fn song_count(&self) -> usize {
        self.collections
            .iter()
            .map(|collection| collection.songs.len())
            .sum()
    }

    pub fn validate(&self) -> Result<(), String> {
        if self.format != "panondang-catalogue" {
            return Err("Format paket katalog tidak dikenal".to_string());
        }
        if self.version != 1 {
            return Err(format!("Versi paket katalog {} belum didukung", self.version));
        }
        if self.collections.is_empty() || self.song_count() == 0 {
            return Err("Paket katalog tidak berisi lagu".to_string());
        }
        for collection in &self.collections {
            for song in &collection.songs {
                if song.number.trim().is_empty() || song.title.trim().is_empty() {
                    return Err(format!(
                        "Lagu pada koleksi {} tidak memiliki nomor atau judul",
                        collection.short
                    ));
                }
                if song.verses.is_empty()
                    || song.verses.iter().any(|verse| verse.lines.is_empty())
                {
                    return Err(format!(
                        "Lagu {} {} tidak memiliki bait yang dapat dibaca",
                        collection.short, song.number
                    ));
                }
            }
        }
        Ok(())
    }

    /// Cari lagu berdasarkan koleksi, nomor, atau potongan judul.
    pub fn search<'a>(
        &'a self,
        collection_id: Option<&str>,
        query: &str,
        limit: usize,
    ) -> Vec<(&'a CatalogueCollection, &'a CatalogueSong)> {
        let query = query.trim().to_lowercase();
        let mut results = Vec::new();
        for collection in &self.collections {
            if collection_id.is_some_and(|id| id != collection.id) {
                continue;
            }
            for song in &collection.songs {
                let haystack = format!(
                    "{} {} {} {}",
                    collection.short,
                    song.number,
                    song.title,
                    song.original_title.as_deref().unwrap_or_default()
                )
                .to_lowercase();
                if query.is_empty() || haystack.contains(&query) {
                    results.push((collection, song));
                    if results.len() >= limit {
                        return results;
                    }
                }
            }
        }
        results
    }
}

#[cfg(test)]
mod catalogue_tests {
    use super::*;

    fn sample_pack() -> CataloguePack {
        CataloguePack {
            format: "panondang-catalogue".to_string(),
            version: 1,
            name: "Contoh".to_string(),
            generated_at: "2026-12-17T00:00:00Z".to_string(),
            source: "uji".to_string(),
            collections: vec![CatalogueCollection {
                id: "bn".to_string(),
                name: "Buku Nyanyian HKBP".to_string(),
                short: "BN".to_string(),
                language: "Bahasa Indonesia".to_string(),
                songs: vec![CatalogueSong {
                    id: "bn-1".to_string(),
                    number: "1".to_string(),
                    title: "Hai Bangkitlah Jiwaku".to_string(),
                    original_title: None,
                    key: None,
                    verses: vec![CatalogueVerse {
                        verse_type: "bait".to_string(),
                        label: None,
                        number: Some("1".to_string()),
                        lines: vec!["Baris contoh".to_string()],
                    }],
                }],
            }],
        }
    }

    #[test]
    fn validates_and_searches_catalogue() {
        let pack = sample_pack();
        assert!(pack.validate().is_ok());
        assert_eq!(pack.song_count(), 1);
        assert_eq!(pack.search(Some("bn"), "bangkit", 10).len(), 1);
        assert_eq!(pack.search(Some("kj"), "bangkit", 10).len(), 0);
    }
}
