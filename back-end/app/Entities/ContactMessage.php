<?php

namespace App\Entities;

use App\Enums\ContactMessageStatus;

class ContactMessage extends BaseEntity
{
    public string $fullName;

    public string $email;

    public ?string $phone;

    public ?string $subject;

    public string $message;

    public ContactMessageStatus $status;

    public ?string $adminReply;

    public ?int $repliedBy;

    public ?string $repliedAt;

    public function __construct(
        string $fullName,
        string $email,
        string $message,
        ?string $phone = null,
        ?string $subject = null,
        ContactMessageStatus $status = ContactMessageStatus::UNREAD,
        ?string $adminReply = null,
        ?int $repliedBy = null,
        ?string $repliedAt = null,
        ?int $id = null,
        ?string $createdAt = null,
        ?string $updatedAt = null
    ) {
        parent::__construct($id, $createdAt, $updatedAt);

        $this->fullName = $fullName;
        $this->email = $email;
        $this->phone = $phone;
        $this->subject = $subject;
        $this->message = $message;
        $this->status = $status;
        $this->adminReply = $adminReply;
        $this->repliedBy = $repliedBy;
        $this->repliedAt = $repliedAt;
    }
}