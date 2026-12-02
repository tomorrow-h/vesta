<?php

declare(strict_types=1);

namespace App\Services;

use App\Entities\FAQ;
use App\Enums\FAQStatus;
use App\Repositories\FAQRepository;
use RuntimeException;

class FAQService
{
    public const ALLOWED_CATEGORIES = ['product', 'order', 'shipping', 'warranty'];

    public function __construct(private FAQRepository $faqs)
    {
    }

    /** @return FAQ[] */
    public function getPublicList(array $query = []): array
    {
        $category = $this->parseFilterCategory($query['category'] ?? null);
        $search = trim((string) ($query['search'] ?? ''));

        return $this->faqs->findActive($category, $search);
    }

    /** @return FAQ[] */
    public function getAdminList(array $query = []): array
    {
        $category = $this->parseFilterCategory($query['category'] ?? null);
        $status = $this->parseFilterStatus($query['status'] ?? null);
        $search = trim((string) ($query['search'] ?? ''));

        return $this->faqs->findAll($category, $status, $search);
    }

    public function getDetail(int $id): FAQ
    {
        $faq = $this->faqs->findById($id);

        if (!$faq) {
            throw new RuntimeException('Không tìm thấy câu hỏi.', 404);
        }

        return $faq;
    }

    public function create(array $data, int $adminId): FAQ
    {
        $validated = $this->validate($data);

        $id = $this->faqs->create(new FAQ(
            question: $validated['question'],
            answer: $validated['answer'],
            category: $validated['category'],
            sortOrder: $validated['sort_order'],
            status: $validated['status'],
            createdBy: $adminId,
            updatedBy: $adminId
        ));

        return $this->getDetail($id);
    }

    public function submitQuestion(array $data, int $userId): FAQ
    {
        $validated = $this->validate([
            'category' => is_string($data['category'] ?? 'product') ? ($data['category'] ?? 'product') : '',
            'question' => is_string($data['question'] ?? null) ? $data['question'] : '',
            'status' => FAQStatus::INACTIVE->value,
        ], allowUnanswered: true);

        return $this->getDetail($this->faqs->create(new FAQ(
            question: $validated['question'],
            answer: '',
            category: $validated['category'],
            status: FAQStatus::INACTIVE,
            createdBy: $userId
        )));
    }

    public function update(int $id, array $data, int $adminId): FAQ
    {
        $current = $this->getDetail($id);

        $merged = [
            'category' => $data['category'] ?? $current->category,
            'question' => $data['question'] ?? $current->question,
            'answer' => $data['answer'] ?? $current->answer,
            'sort_order' => $data['sort_order'] ?? $data['sortOrder'] ?? $current->sortOrder,
            'status' => $data['status'] ?? $current->status->value,
        ];

        $validated = $this->validate($merged);

        $current->category = $validated['category'];
        $current->question = $validated['question'];
        $current->answer = $validated['answer'];
        $current->sortOrder = $validated['sort_order'];
        $current->status = $validated['status'];
        $current->updatedBy = $adminId;

        $this->faqs->update($current);

        return $this->getDetail($id);
    }

    public function delete(int $id): void
    {
        $this->getDetail($id);
        $this->faqs->delete($id);
    }

    private function validate(array $data, bool $allowUnanswered = false): array
    {
        $category = strtolower(trim((string) ($data['category'] ?? 'product')));
        $question = trim((string) ($data['question'] ?? ''));
        $answer = trim((string) ($data['answer'] ?? ''));
        $rawSortOrder = $data['sort_order'] ?? $data['sortOrder'] ?? 0;
        $rawStatus = strtolower(trim((string) ($data['status'] ?? 'active')));

        $errors = [];

        if (!in_array($category, self::ALLOWED_CATEGORIES, true)) {
            $errors['category'] = 'Chủ đề không hợp lệ (product, order, shipping, warranty).';
        }

        if ($question === '') {
            $errors['question'] = 'Vui lòng nhập câu hỏi.';
        } elseif (mb_strlen($question) > 500) {
            $errors['question'] = 'Câu hỏi tối đa 500 ký tự.';
        }

        if ($answer === '' && !$allowUnanswered) {
            $errors['answer'] = 'Vui lòng nhập câu trả lời.';
        } elseif (mb_strlen($answer) > 5000) {
            $errors['answer'] = 'Câu trả lời tối đa 5000 ký tự.';
        }

        $sortOrder = filter_var($rawSortOrder, FILTER_VALIDATE_INT);
        if ($sortOrder === false || $sortOrder < 0) {
            $errors['sort_order'] = 'Thứ tự hiển thị phải là số nguyên không âm.';
        }

        $status = FAQStatus::tryFrom($rawStatus);
        if (!$status) {
            $errors['status'] = 'Trạng thái phải là active hoặc inactive.';
        }

        if ($errors) {
            throw new ValidationException($errors);
        }

        return [
            'category' => $category,
            'question' => $question,
            'answer' => $answer,
            'sort_order' => (int) $sortOrder,
            'status' => $status,
        ];
    }

    private function parseFilterCategory(mixed $value): ?string
    {
        if ($value === null || trim((string) $value) === '' || strtolower(trim((string) $value)) === 'all') {
            return null;
        }

        $category = strtolower(trim((string) $value));
        if (!in_array($category, self::ALLOWED_CATEGORIES, true)) {
            throw new RuntimeException('Chủ đề FAQ không hợp lệ.', 422);
        }

        return $category;
    }

    private function parseFilterStatus(mixed $value): ?string
    {
        if ($value === null || trim((string) $value) === '' || strtolower(trim((string) $value)) === 'all') {
            return null;
        }

        $status = FAQStatus::tryFrom(strtolower(trim((string) $value)));
        if (!$status) {
            throw new RuntimeException('Trạng thái FAQ phải là active hoặc inactive.', 422);
        }

        return $status->value;
    }
}
