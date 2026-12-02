<?php

namespace App\Config;

use PDO;
use RuntimeException;

class Initializer
{
	public function __construct(private PDO $db)
	{
	}

	public function initialize(): void
	{
		$generator = new GenData($this->db);
		$generateSamples = $generator->prepare();
		$this->db->beginTransaction();

		try {
			$this->initializeRoles();
			$this->initializeAdmin();

			if ($generateSamples) {
				$generator->generate();
			}

			$this->db->commit();
		} catch (\Throwable $e) {
			if ($this->db->inTransaction()) {
				$this->db->rollBack();
			}

			throw $e;
		}
	}

	private function initializeRoles(): void
	{
		$roles = [
			'ADMIN' => 'Quản trị viên hệ thống',
			'CUSTOMER' => 'Khách hàng',
		];

		$find = $this->db->prepare(
			'SELECT id FROM roles WHERE name = :name LIMIT 1'
		);

		$insert = $this->db->prepare(
			'INSERT INTO roles (name, description, created_at)
             VALUES (:name, :description, NOW())'
		);

		foreach ($roles as $name => $description) {
			$find->execute(['name' => $name]);

			if ($find->fetch(PDO::FETCH_ASSOC)) {
				continue;
			}

			$insert->execute([
				'name' => $name,
				'description' => $description,
			]);
		}
	}

	private function initializeAdmin(): void
	{
		$findRole = $this->db->prepare(
			'SELECT id FROM roles WHERE name = :name LIMIT 1'
		);

		$findRole->execute(['name' => 'ADMIN']);

		$adminRole = $findRole->fetch(PDO::FETCH_ASSOC);

		if (!$adminRole) {
			throw new RuntimeException('Không tìm thấy role ADMIN.');
		}

		$checkAdmin = $this->db->prepare(
			'SELECT id FROM users WHERE role_id = :role_id LIMIT 1'
		);

		$checkAdmin->execute([
			'role_id' => (int) $adminRole['id'],
		]);

		// Đã có admin thì không tạo lại.
		if ($checkAdmin->fetch(PDO::FETCH_ASSOC)) {
			return;
		}

		$password = $_ENV['ADMIN_PASSWORD'] ?? '';

		if ($password === '') {
			throw new RuntimeException(
				'ADMIN_PASSWORD chưa được cấu hình trong .env.'
			);
		}

		$insert = $this->db->prepare(
			'INSERT INTO users (
                role_id,
                full_name,
                email,
                password_hash,
                status,
                created_at,
                updated_at
            ) VALUES (
                :role_id,
                :full_name,
                :email,
                :password_hash,
                :status,
                NOW(),
                NOW()
            )'
		);

		$insert->execute([
			'role_id' => (int) $adminRole['id'],
			'full_name' => 'Administrator',
			'email' => 'admin@company.local',
			'password_hash' => password_hash($password, PASSWORD_DEFAULT),
			'status' => 'active',
		]);
	}
}
