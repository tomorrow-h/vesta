<?php

namespace App\Entities;

use App\Enums\UserStatus;

class User extends BaseEntity
{
    public int $roleId;

    public string $fullName;

    public string $email;

    public string $passwordHash;

    public ?string $phone = null;

    public UserStatus $status = UserStatus::ACTIVE;
    
    public ?string $emailVerifiedAt = null;

    public ?string $lastLoginAt = null;

    public function __construct(
        int $roleId,
        string $fullName,
        string $email,
        string $passwordHash,
        ?string $phone = null,
        UserStatus $status = UserStatus::ACTIVE,
        ?int $id = null,
        ?string $createdAt = null,
        ?string $updatedAt = null
    ) {
        parent::__construct($id, $createdAt, $updatedAt);

        $this->roleId = $roleId;
        $this->fullName = $fullName;
        $this->email = $email;
        $this->passwordHash = $passwordHash;
        $this->phone = $phone;
        $this->status = $status;
    }
}