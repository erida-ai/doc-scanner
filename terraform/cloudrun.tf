resource "google_cloud_run_v2_service" "backend" {
  name                = "virtual-archive"
  location            = var.region
  ingress             = "INGRESS_TRAFFIC_ALL"
  deletion_protection = false

  template {
    service_account = google_service_account.cloudrun.email

    containers {
      # Placeholder за първи apply — deploy-backend.sh го заменя с реалния образ.
      # lifecycle.ignore_changes пази Terraform от revert след това.
      image = "us-docker.pkg.dev/cloudrun/container/hello"

      env {
        name = "GEMINI_API_KEY"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.gemini_api_key.secret_id
            version = "latest"
          }
        }
      }
    }
  }

  # Image tag is managed by deploy-backend.sh, not Terraform.
  lifecycle {
    ignore_changes = [template[0].containers[0].image, client, client_version, template[0].scaling]
  }

  depends_on = [
    google_project_service.run,
    google_project_iam_member.cloudrun_secret_accessor,
    google_project_iam_member.cloudrun_firestore,
    google_secret_manager_secret_version.gemini_api_key,
  ]
}

resource "google_cloud_run_v2_service_iam_member" "public_invoker" {
  name     = google_cloud_run_v2_service.backend.name
  location = var.region
  role     = "roles/run.invoker"
  member   = "allUsers"
}
