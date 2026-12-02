<?php

namespace App\Repositories;

use App\Entities\ContactMessage;
use App\Enums\ContactMessageStatus;
use PDO;

class ContactMessageRepository extends BaseRepository
{
    private function mapToEntity(array $row): ContactMessage
    {
        return new ContactMessage(
            fullName: $row['full_name'],
            email: $row['email'],
            message: $row['message'],
            phone: $row['phone'],
            subject: $row['subject'],
            status: ContactMessageStatus::from($row['status']),
            adminReply: $row['admin_reply'],
            repliedBy: $row['replied_by'] !== null
                ? (int) $row['replied_by']
                : null,
            repliedAt: $row['replied_at'],
            id: (int) $row['id'],
            createdAt: $row['created_at'],
            updatedAt: $row['updated_at']
        );
    }

    public function findById(int $id): ?ContactMessage
    {
        $sql = "
            SELECT *
            FROM contact_messages
            WHERE id = :id
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['id' => $id]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    /**
     * Lấy tất cả liên hệ.
     *
     * @return ContactMessage[]
     */
    public function findAll(): array
    {
        $sql = "
            SELECT *
            FROM contact_messages
            ORDER BY created_at DESC
        ";

        $stmt = $this->db->query($sql);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(
            fn(array $row) => $this->mapToEntity($row),
            $rows
        );
    }

    /**
     * Lấy liên hệ theo trạng thái.
     *
     * @return ContactMessage[]
     */
    public function findByStatus(
        ContactMessageStatus $status
    ): array {
        $sql = "
            SELECT *
            FROM contact_messages
            WHERE status = :status
            ORDER BY created_at DESC
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            'status' => $status->value
        ]);

        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(
            fn(array $row) => $this->mapToEntity($row),
            $rows
        );
    }

    public function create(ContactMessage $contact): int
    {
        $sql = "
            INSERT INTO contact_messages (
                full_name,
                email,
                phone,
                subject,
                message,
                status
            ) VALUES (
                :full_name,
                :email,
                :phone,
                :subject,
                :message,
                :status
            )
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            'full_name' => $contact->fullName,
            'email' => $contact->email,
            'phone' => $contact->phone,
            'subject' => $contact->subject,
            'message' => $contact->message,
            'status' => $contact->status->value
        ]);

        return (int) $this->db->lastInsertId();
    }

    /**
     * Cập nhật trạng thái liên hệ.
     */
    public function updateStatus(
        int $id,
        ContactMessageStatus $status
    ): bool {
        $sql = "
            UPDATE contact_messages
            SET status = :status
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'id' => $id,
            'status' => $status->value
        ]);
    }

    /**
     * Lưu phản hồi của quản trị viên.
     */
    public function reply(
        int $id,
        string $adminReply,
        int $repliedBy
    ): bool {
        $sql = "
            UPDATE contact_messages
            SET
                admin_reply = :admin_reply,
                replied_by = :replied_by,
                replied_at = CURRENT_TIMESTAMP,
                status = :status
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'id' => $id,
            'admin_reply' => $adminReply,
            'replied_by' => $repliedBy,
            'status' => ContactMessageStatus::REPLIED->value
        ]);
    }

    public function delete(int $id): bool
    {
        $sql = "
            DELETE FROM contact_messages
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute(['id' => $id]);
    }
    /**
     * Danh sách liên hệ có lọc trạng thái, tìm kiếm và phân trang.
     *
     * @return array{items: ContactMessage[], total: int}
     */
    public function paginate(
        int $page,
        int $limit,
        ?ContactMessageStatus $status = null,
        string $search = ''
    ): array {
        $where = [];
        $params = [];

        if ($status !== null) {
            $where[] = 'status = :status';
            $params['status'] = $status->value;
        }

        if ($search !== '') {
            $where[] = '(full_name LIKE :s1 OR email LIKE :s2 OR subject LIKE :s3)';
            $like = '%' . $search . '%';
            $params['s1'] = $like;
            $params['s2'] = $like;
            $params['s3'] = $like;
        }

        $whereSql = $where ? 'WHERE ' . implode(' AND ', $where) : '';

        $countStmt = $this->db->prepare(
            "SELECT COUNT(*) FROM contact_messages {$whereSql}"
        );
        $countStmt->execute($params);
        $total = (int) $countStmt->fetchColumn();

        $offset = ($page - 1) * $limit;

        $stmt = $this->db->prepare("
            SELECT *
            FROM contact_messages
            {$whereSql}
            ORDER BY created_at DESC, id DESC
            LIMIT {$limit} OFFSET {$offset}
        ");
        $stmt->execute($params);

        $items = array_map(
            fn(array $row) => $this->mapToEntity($row),
            $stmt->fetchAll(PDO::FETCH_ASSOC)
        );

        return ['items' => $items, 'total' => $total];
    }

    /**
     * Đếm số liên hệ theo từng trạng thái (dùng cho badge / dashboard).
     *
     * @return array<string, int>
     */
    public function countByStatus(): array
    {
        $result = [];
        foreach (ContactMessageStatus::cases() as $case) {
            $result[$case->value] = 0;
        }

        $stmt = $this->db->query(
            'SELECT status, COUNT(*) AS total FROM contact_messages GROUP BY status'
        );

        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $result[$row['status']] = (int) $row['total'];
        }

        return $result;
    }
}
