# RDS DB Subnet Group
resource "aws_db_subnet_group" "securecloud" {
  name       = "${var.project_name}-${var.environment}-db-subnet-group"
  subnet_ids = aws_subnet.private[*].id


  tags = {
    Name        = "${var.project_name}-${var.environment}-db-subnet-group"
    Project     = var.project_name
    Environment = var.environment
  }
}

# RDS MySQL Database
resource "aws_db_instance" "securecloud" {
  identifier = "${var.project_name}-${var.environment}-mysql"

  engine         = "mysql"
  engine_version = "8.0"
  instance_class = "db.t3.micro"

  allocated_storage     = 20
  max_allocated_storage = 50
  storage_type          = "gp3"
  storage_encrypted     = true

  db_name  = "securecloud"
  username = "securecloud_admin"

  manage_master_user_password = true

  db_subnet_group_name   = aws_db_subnet_group.securecloud.name
  vpc_security_group_ids = [aws_security_group.database.id]

  publicly_accessible = false

  multi_az                  = false
  backup_retention_period   = 7
  copy_tags_to_snapshot     = true
  deletion_protection       = true
  skip_final_snapshot       = false
  final_snapshot_identifier = "${var.project_name}-${var.environment}-final"

  auto_minor_version_upgrade = true

  backup_window      = "03:00-04:00"
  maintenance_window = "sun:04:00-sun:05:00"

  lifecycle {
    prevent_destroy = true
  }

  tags = {
    Name        = "${var.project_name}-${var.environment}-mysql"
    Project     = var.project_name
    Environment = var.environment
  }
}
