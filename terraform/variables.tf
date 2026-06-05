variable "gcp_project_id" {
  description = "GCP project ID"
  type        = string
  default     = "erida-tools"
}

variable "region" {
  description = "GCP region"
  type        = string
  default     = "europe-west1"
}

variable "gemini_api_key" {
  description = "Google Gemini API key (aistudio.google.com)"
  type        = string
  sensitive   = true
}

variable "atlas_org_id" {
  description = "MongoDB Atlas organization ID"
  type        = string
}

variable "atlas_public_key" {
  description = "MongoDB Atlas API public key"
  type        = string
}

variable "atlas_private_key" {
  description = "MongoDB Atlas API private key"
  type        = string
  sensitive   = true
}

variable "atlas_db_password" {
  description = "Password for the MongoDB Atlas app user"
  type        = string
  sensitive   = true
}
