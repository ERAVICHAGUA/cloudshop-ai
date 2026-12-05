variable "database_url" {
  description = "Database connection URL for CloudShop backend"
  type        = string
  sensitive   = true
}

variable "jwt_secret_key" {
  description = "Secret key used by CloudShop backend to sign JWT access tokens"
  type        = string
  sensitive   = true
}