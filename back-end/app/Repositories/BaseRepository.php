<?php

namespace App\Repositories;

use App\Config\Database;
use PDO;

abstract class BaseRepository
{
	protected PDO $db;

	public function __construct()
	{
		$this->db = Database::getConnection();
	}

	public function getConnection(): PDO
	{
		return $this->db;
	}
}
