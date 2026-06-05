resource "google_cloud_run_v2_service" "backend" {
  name     = "virtual-archive"
  location = var.region
  ingress  = "INGRESS_TRAFFIC_ALL"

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

      env {
        name = "MONGODB_URI"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.mongodb_uri.secret_id
            version = "latest"
          }
        }
      }

      env {
        name  = "MONGODB_DB"
        value = "virtual_archive"
      }
    }
  }

  # Image tag is managed by deploy-backend.sh, not Terraform.
  lifecycle {
    ignore_changes = [template[0].containers[0].image, client, client_version]
  }

  depends_on = [
    google_project_service.run,
    google_project_iam_member.cloudrun_secret_accessor,
    google_secret_manager_secret_version.gemini_api_key,
    google_secret_manager_secret_version.mongodb_uri,
  ]
}

resource "google_cloud_run_v2_service_iam_member" "public_invoker" {
  name     = google_cloud_run_v2_service.backend.name
  location = var.region
  role     = "roles/run.invoker"
  member   = "allUsers"
}
