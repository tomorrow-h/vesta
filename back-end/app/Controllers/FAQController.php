<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Controllers\Concerns\JsonApi;
use App\Entities\FAQ;
use App\Repositories\RoleRepository;
use App\Routing\Route;
use App\Services\AuthService;
use App\Services\FAQService;
use RuntimeException;

class FAQController
{
    use JsonApi;

    public function __construct(
        private FAQService $faqs,
        private AuthService $auth,
        private RoleRepository $roles
    ) {
    }

    #[Route('GET', '/api/faqs')]
    public function publicIndex(): never
    {
        try {
            $items = array_map(
                fn(FAQ $faq) => $this->serialize($faq, includeAudit: false),
                $this->faqs->getPublicList($_GET)
            );

            $this->respond(200, true, 'Lấy danh sách câu hỏi thường gặp thành công.', [
                'faqs' => $items,
            ]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[Route('POST', '/api/faqs')]
    public function submitQuestion(): never
    {
        try {
            $user = $this->auth->currentUser();
            if (!$user) {
                throw new RuntimeException('Vui lòng đăng nhập để gửi câu hỏi.', 401);
            }
            $faq = $this->faqs->submitQuestion($this->readJson(), (int) $user['id']);
            $this->respond(201, true, 'Đã gửi câu hỏi cho Vesta.', ['id' => $faq->id]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[Route('GET', '/api/admin/faqs')]
    public function adminIndex(): never
    {
        try {
            $this->requireAdmin();

            $items = array_map(
                fn(FAQ $faq) => $this->serialize($faq),
                $this->faqs->getAdminList($_GET)
            );

            $this->respond(200, true, 'Lấy danh sách FAQ thành công.', [
                'faqs' => $items,
            ]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[Route('GET', '/api/admin/faqs/{id}')]
    public function adminShow(int $id): never
    {
        try {
            $this->requireAdmin();

            $this->respond(200, true, 'Lấy chi tiết FAQ thành công.', [
                'faq' => $this->serialize($this->faqs->getDetail($id)),
            ]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[Route('POST', '/api/admin/faqs')]
    public function store(): never
    {
        try {
            $admin = $this->requireAdmin();
            $faq = $this->faqs->create($this->readJson(), (int) $admin['id']);

            $this->respond(201, true, 'Thêm câu hỏi thành công.', [
                'faq' => $this->serialize($faq),
            ]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[Route('PUT', '/api/admin/faqs/{id}')]
    public function update(int $id): never
    {
        try {
            $admin = $this->requireAdmin();
            $faq = $this->faqs->update($id, $this->readJson(), (int) $admin['id']);

            $this->respond(200, true, 'Cập nhật câu hỏi thành công.', [
                'faq' => $this->serialize($faq),
            ]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[Route('DELETE', '/api/admin/faqs/{id}')]
    public function destroy(int $id): never
    {
        try {
            $this->requireAdmin();
            $this->faqs->delete($id);

            $this->respond(200, true, 'Xóa câu hỏi thành công.');
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    private function serialize(FAQ $faq, bool $includeAudit = true): array
    {
        return [
            'id' => $faq->id,
            'category' => $faq->category,
            'question' => $faq->question,
            'answer' => $faq->answer,
            'sortOrder' => $faq->sortOrder,
            'status' => $faq->status->value,
            ...($includeAudit ? ['createdBy' => $faq->createdBy, 'updatedBy' => $faq->updatedBy] : []),
            'createdAt' => $faq->createdAt,
            'updatedAt' => $faq->updatedAt,
        ];
    }
}
