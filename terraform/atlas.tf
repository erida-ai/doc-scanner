resource "mongodbatlas_project" "main" {
  name   = "virtual-archive"
  org_id = var.atlas_org_id
}

resource "mongodbatlas_cluster" "main" {
  project_id = mongodbatlas_project.main.id
  name       = "virtual-archive"

  # M0 free tier on GCP europe-west1
  provider_name               = "TENANT"
  backing_provider_name       = "GCP"
  provider_region_name        = "WESTERN_EUROPE"
  provider_instance_size_name = "M0"
}

resource "mongodbatlas_database_user" "app" {
  project_id         = mongodbatlas_project.main.id
  username           = "app"
  password           = var.atlas_db_password
  auth_database_name = "admin"

  roles {
    role_name     = "readWrite"
    database_name = "virtual_archive"
  }
}

# Cloud Run uses dynamic IPs — allowlist the entire internet;
# Atlas M0 does not support VPC peering or private endpoints.
resource "mongodbatlas_project_ip_access_list" "all" {
  project_id = mongodbatlas_project.main.id
  cidr_block = "0.0.0.0/0"
  comment    = "Cloud Run egress IPs are dynamic"
}

locals {
  atlas_host  = replace(mongodbatlas_cluster.main.connection_strings[0].standard_srv, "mongodb+srv://", "")
  mongodb_uri = "mongodb+srv://app:${var.atlas_db_password}@${local.atlas_host}/virtual_archive"
}
