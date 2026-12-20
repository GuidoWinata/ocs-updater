fn main() {
    println!("cargo:rerun-if-env-changed=OCS_CONTENT_PORTAL_ORIGIN");
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(
        tauri_build::AppManifest::new().commands(&[
            "backend_status",
            "start_backend",
            "create_backup",
            "application_info",
            "inspect_offline_update",
            "check_online_update",
            "install_online_update",
            "online_update_progress",
            "content_authorize",
            "content_sign_out",
            "check_content_update",
            "content_update_progress",
            "start_content_update",
            "rollback_content_update",
            "open_content_player",
            "close_content_player",
        ]),
    ))
    .expect("build Tauri desktop permissions");
}
