<?php

namespace App\Services;

use App\Entities\ContactMessage;
use App\Enums\ContactMessageStatus;
use App\Repositories\ContactMessageRepository;
use RuntimeException;

class ContactService
{
    /** Số giây tối thiểu giữa 2 lần gửi liên hệ từ cùng một phiên. */
    private const SUBMIT_COOLDOWN = 30;

    public function __construct(private ContactMessageRepository $contacts)
    {
    }

    /**
     * Khách gửi form liên hệ (không cần đăng nhập).
     */
    public function submit(array $data): int
    {
        // Honeypot: bot thường tự điền mọi input, kể cả input ẩn "website".
        if (!empty($data['website'] ?? '')) {
            throw new RuntimeException('Yêu cầu không hợp lệ.', 400);
        }

        $last = $_SESSION['contact_last_submit'] ?? 0;
        if (time() - (int) $last < self::SUBMIT_COOLDOWN) {
            throw new RuntimeException(
                'Bạn gửi quá nhanh, vui lòng thử lại sau ít giây.',
                422
            );
        }

        $fullName = trim((string) ($data['full_name'] ?? ''));
        $email = trim((string) ($data['email'] ?? ''));
        $phone = trim((string) ($data['phone'] ?? ''));
        $subject = trim((string) ($data['subject'] ?? ''));
        $message = trim((string) ($data['message'] ?? ''));

        $errors = [];

        if ($fullName === '') {
            $errors['full_name'] = 'Vui lòng nhập họ tên.';
        } elseif (mb_strlen($fullName) > 120) {
            $errors['full_name'] = 'Họ tên tối đa 120 ký tự.';
        }

        if ($email === '') {
            $errors['email'] = 'Vui lòng nhập email.';
        } elseif (mb_strlen($email) > 190 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $errors['email'] = 'Email không hợp lệ.';
        }

        if ($phone !== '' && !preg_match('/^(\+84|0)[0-9]{9,10}$/', $phone)) {
            $errors['phone'] = 'Số điện thoại không hợp lệ.';
        }

        if ($subject === '') {
            $errors['subject'] = 'Vui lòng nhập tiêu đề.';
        } elseif (mb_strlen($subject) > 200) {
            $errors['subject'] = 'Tiêu đề tối đa 200 ký tự.';
        }

        if ($message === '') {
            $errors['message'] = 'Vui lòng nhập nội dung.';
        } elseif (mb_strlen($message) < 10) {
            $errors['message'] = 'Nội dung tối thiểu 10 ký tự.';
        } elseif (mb_strlen($message) > 5000) {
            $errors['message'] = 'Nội dung tối đa 5000 ký tự.';
        }

        if ($errors) {
            throw new ValidationException($errors);
        }

        $id = $this->contacts->create(new ContactMessage(
            fullName: $fullName,
            email: $email,
            message: $message,
            phone: $phone !== '' ? $phone : null,
            subject: $subject
        ));

        $_SESSION['contact_last_submit'] = time();

        return $id;
    }

    public function list(array $query): array
    {
        $page = filter_var($query['page'] ?? 1, FILTER_VALIDATE_INT);
        $limit = filter_var($query['limit'] ?? 10, FILTER_VALIDATE_INT);

        if ($page === false || $page < 1) {
            throw new RuntimeException('Page phải là số nguyên lớn hơn 0.', 422);
        }
        if ($limit === false || $limit < 1 || $limit > 100) {
            throw new RuntimeException('Limit phải từ 1 đến 100.', 422);
        }

        $status = null;
        if (isset($query['status']) && $query['status'] !== '') {
            $status = $this->parseStatus($query['status']);
        }

        $search = trim((string) ($query['search'] ?? ''));

        $result = $this->contacts->paginate($page, $limit, $status, $search);
        $totalPages = (int) ceil($result['total'] / $limit);

        return [
            'items' => $result['items'],
            'pagination' => [
                'page' => $page,
                'limit' => $limit,
                'totalItems' => $result['total'],
                'totalPages' => $totalPages,
            ],
            'counts' => $this->contacts->countByStatus(),
        ];
    }

    /**
     * Xem chi tiết; liên hệ chưa đọc sẽ tự chuyển sang "đã đọc".
     */
    public function detail(int $id): ContactMessage
    {
        $contact = $this->findOrFail($id);

        if ($contact->status === ContactMessageStatus::UNREAD) {
            $this->contacts->updateStatus($id, ContactMessageStatus::READ);
            $contact->status = ContactMessageStatus::READ;
        }

        return $contact;
    }

    public function updateStatus(int $id, mixed $status): void
    {
        $this->findOrFail($id);

        $newStatus = $this->parseStatus($status);

        if ($newStatus === ContactMessageStatus::REPLIED) {
            throw new RuntimeException(
                'Hãy dùng chức năng phản hồi để chuyển sang "đã phản hồi".',
                422
            );
        }

        $this->contacts->updateStatus($id, $newStatus);
    }

    public function reply(int $id, mixed $reply, int $adminId): void
    {
        $this->findOrFail($id);

        $reply = trim((string) $reply);

        if ($reply === '') {
            throw new ValidationException(['admin_reply' => 'Vui lòng nhập nội dung phản hồi.']);
        }
        if (mb_strlen($reply) > 5000) {
            throw new ValidationException(['admin_reply' => 'Phản hồi tối đa 5000 ký tự.']);
        }

        $this->contacts->reply($id, $reply, $adminId);
    }

    public function delete(int $id): void
    {
        $this->findOrFail($id);
        $this->contacts->delete($id);
    }

    private function findOrFail(int $id): ContactMessage
    {
        $contact = $this->contacts->findById($id);

        if (!$contact) {
            throw new RuntimeException('Không tìm thấy liên hệ.', 404);
        }

        return $contact;
    }

    private function parseStatus(mixed $value): ContactMessageStatus
    {
        $status = ContactMessageStatus::tryFrom(strtolower(trim((string) $value)));

        if (!$status) {
            throw new RuntimeException(
                'Trạng thái phải là unread, read, replied hoặc archived.',
                422
            );
        }

        return $status;
    }
}
