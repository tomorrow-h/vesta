<?php

namespace App\Config;

use PDO;
use Dotenv\Dotenv;

class Database
{
	private static ?PDO $connection = null;

	public static function getConnection(): PDO
	{
		return self::$connection ??= self::connect(selectDatabase: true);
	}

	public static function connectToServer(): PDO
	{
		return self::connect(selectDatabase: false);
	}

	private static function connect(bool $selectDatabase): PDO
	{
		$rootPath = dirname(__DIR__, 2);

		$dotenv = Dotenv::createImmutable($rootPath);
		$dotenv->safeLoad();

		$host = $_ENV['DB_HOST'] ?? '127.0.0.1';
		$port = $_ENV['DB_PORT'] ?? '3306';
		$dbname = $_ENV['DB_NAME'] ?? '';
		$username = $_ENV['DB_USERNAME'] ?? '';
		$password = $_ENV['DB_PASSWORD'] ?? '';
		$charset = $_ENV['DB_CHARSET'] ?? 'utf8mb4';

		$database = $selectDatabase ? ";dbname={$dbname}" : '';
		$dsn = "mysql:host={$host};port={$port}{$database};charset={$charset}";

		return new PDO(
			$dsn,
			$username,
			$password,
			[
				PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
				PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
				PDO::ATTR_EMULATE_PREPARES => false,
			]
		);
	}
}
