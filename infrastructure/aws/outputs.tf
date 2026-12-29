
output "vpc_id" {
  description = "SecureCloud VPC ID"
  value       = aws_vpc.securecloud.id
}

output "vpc_cidr" {
  description = "SecureCloud VPC CIDR"
  value       = aws_vpc.securecloud.cidr_block
}

output "internet_gateway_id" {
  description = "Internet Gateway ID"
  value       = aws_internet_gateway.securecloud.id
}

output "public_subnet_ids" {
  description = "Public subnet IDs"
  value       = aws_subnet.public[*].id
}

output "private_subnet_ids" {
  description = "Private subnet IDs"
  value       = aws_subnet.private[*].id
}

output "public_route_table_id" {
  description = "Public route table ID"
  value       = aws_route_table.public.id
}

output "private_route_table_ids" {
  description = "Private route table IDs"
  value       = aws_route_table.private[*].id
}

output "alb_security_group_id" {
  description = "Application Load Balancer security group ID"
  value       = aws_security_group.alb.id
}

output "application_security_group_id" {
  description = "Application security group ID"
  value       = aws_security_group.application.id
}

output "database_security_group_id" {
  description = "Database security group ID"
  value       = aws_security_group.database.id
}

output "database_endpoint" {
  description = "RDS MySQL database endpoint"
  value       = aws_db_instance.securecloud.endpoint
}

output "database_name" {
  description = "RDS database name"
  value       = aws_db_instance.securecloud.db_name
}

output "database_port" {
  description = "RDS MySQL database port"
  value       = aws_db_instance.securecloud.port
}

output "alb_dns_name" {
  description = "Application Load Balancer DNS name"
  value       = aws_lb.application.dns_name
}

output "alb_zone_id" {
  description = "Application Load Balancer Route 53 zone ID"
  value       = aws_lb.application.zone_id
}

output "application_instance_id" {
  description = "Private EC2 application instance ID"
  value       = aws_instance.application.id
}

output "application_target_group_arn" {
  description = "Application Load Balancer target group ARN"
  value       = aws_lb_target_group.application.arn
}