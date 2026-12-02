<?php

namespace App\Controllers;

use App\Routing\Route;

use App\Controllers\Concerns\JsonApi;
use App\Entities\ContactMessage;
use App\Repositories\RoleRepository;
use App\Services\AuthService;
use App\Services\ContactService;
use RuntimeException;
use OpenApi\Attributes as OA;

class ContactController
{
    use JsonApi;

    public function __construct(
        private ContactService $contacts,
        private AuthService $auth,
        private RoleRepository $roles
    ) {
    }

    #[OA\Post(
        path: "/api/contact",
        tags: ["Contact"],
        summary: "Khách gửi liên hệ",
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["full_name", "email", "subject", "message"],
                properties: [
                    new OA\Property(property: "full_name", type: "string", example: "Nguyễn Văn A"),
                    new OA\Property(property: "email", type: "string", example: "a@gmail.com"),
                    new OA\Property(property: "phone", type: "string", example: "0901234567"),
                    new OA\Property(property: "subject", type: "string", example: "Tư vấn sofa"),
                    new OA\Property(property: "message", type: "string", example: "Tôi muốn hỏi giá sofa góc chữ L."),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: "Gửi thành công", content: new OA\JsonContent(ref: "#/components/schemas/ApiMessage")),
            new OA\Response(response: 422, description: "Dữ liệu không hợp lệ", content: new OA\JsonContent(ref: "#/components/schemas/ApiError")),
        ]
    )]
    #[Route('POST', '/api/contact')]
    public function submit(): never
    {
        try {
            $id = $this->contacts->submit($this->readJson());
            $this->respond(201, true, 'Cảm ơn bạn! Chúng tôi sẽ phản hồi sớm nhất.', ['id' => $id]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[OA\Get(
        path: "/api/admin/contacts",
        tags: ["Contact"],
        summary: "Danh sách liên hệ (admin)",
        description: "Có phân trang, lọc trạng thái, tìm theo tên / email / chủ đề; kèm số lượng theo từng trạng thái.",
        security: [["sessionCookie" => []]],
        parameters: [
            new OA\Parameter(name: "page", in: "query", schema: new OA\Schema(type: "integer", default: 1)),
            new OA\Parameter(name: "limit", in: "query", schema: new OA\Schema(type: "integer", default: 10)),
            new OA\Parameter(name: "status", in: "query", schema: new OA\Schema(type: "string", enum: ["unread", "read", "replied", "archived"])),
            new OA\Parameter(name: "search", in: "query", schema: new OA\Schema(type: "string")),
        ],
        responses: [
            new OA\Response(response: 200, description: "OK", content: new OA\JsonContent(properties: [
                new OA\Property(property: "success", type: "boolean", example: true),
                new OA\Property(property: "data", type: "object", properties: [
                    new OA\Property(property: "items", type: "array", items: new OA\Items(ref: "#/components/schemas/ContactMessage")),
                    new OA\Property(property: "pagination", ref: "#/components/schemas/Pagination"),
                    new OA\Property(property: "counts", type: "object", example: ["unread" => 2, "read" => 3, "replied" => 1, "archived" => 0]),
                ]),
            ])),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 403, description: "Không có quyền"),
        ]
    )]
    #[Route('GET', '/api/admin/contacts')]
    public function adminIndex(): never
    {
        try {
            $this->requireAdmin();
            $result = $this->contacts->list($_GET);
            $result['items'] = array_map([$this, 'serialize'], $result['items']);
            $this->respond(200, true, 'Lấy danh sách liên hệ thành công.', $result);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[OA\Get(path: "/api/admin/contacts/{id}", tags: ["Contact"], summary: "Chi tiết liên hệ",
        description: "Liên hệ chưa đọc sẽ tự chuyển sang đã đọc.",
        security: [["sessionCookie" => []]],
        parameters: [new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer"))],
        responses: [
            new OA\Response(response: 200, description: "OK", content: new OA\JsonContent(properties: [
                new OA\Property(property: "success", type: "boolean", example: true),
                new OA\Property(property: "data", ref: "#/components/schemas/ContactMessage"),
            ])),
            new OA\Response(response: 404, description: "Không tìm thấy"),
        ])]
    #[Route('GET', '/api/admin/contacts/{id}')]
    public function adminShow(int $id): never
    {
        try {
            $this->requireAdmin();
            $contact = $this->contacts->detail($id);
            $this->respond(200, true, 'Lấy chi tiết liên hệ thành công.', $this->serialize($contact));
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[OA\Patch(path: "/api/admin/contacts/{id}/status", tags: ["Contact"], summary: "Đổi trạng thái liên hệ",
        security: [["sessionCookie" => []]],
        parameters: [new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer"))],
        requestBody: new OA\RequestBody(content: new OA\JsonContent(properties: [
            new OA\Property(property: "status", type: "string", enum: ["unread", "read", "replied", "archived"], example: "read"),
        ])),
        responses: [
            new OA\Response(response: 200, description: "OK", content: new OA\JsonContent(ref: "#/components/schemas/ApiMessage")),
            new OA\Response(response: 404, description: "Không tìm thấy"),
            new OA\Response(response: 422, description: "Trạng thái không hợp lệ"),
        ])]
    #[Route('PATCH', '/api/admin/contacts/{id}/status')]
    public function updateStatus(int $id): never
    {
        try {
            $this->requireAdmin();
            $data = $this->readJson();
            $this->contacts->updateStatus($id, $data['status'] ?? '');
            $this->respond(200, true, 'Cập nhật trạng thái thành công.');
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[OA\Post(path: "/api/admin/contacts/{id}/reply", tags: ["Contact"], summary: "Phản hồi liên hệ",
        security: [["sessionCookie" => []]],
        parameters: [new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer"))],
        requestBody: new OA\RequestBody(content: new OA\JsonContent(properties: [
            new OA\Property(property: "admin_reply", type: "string", maxLength: 5000, example: "Chào anh/chị, VESTA sẽ liên hệ tư vấn trong hôm nay."),
        ])),
        responses: [
            new OA\Response(response: 200, description: "OK", content: new OA\JsonContent(ref: "#/components/schemas/ApiMessage")),
            new OA\Response(response: 404, description: "Không tìm thấy"),
            new OA\Response(response: 422, description: "Nội dung phản hồi không hợp lệ"),
        ])]
    #[Route('POST', '/api/admin/contacts/{id}/reply')]
    public function reply(int $id): never
    {
        try {
            $admin = $this->requireAdmin();
            $data = $this->readJson();
            $this->contacts->reply($id, $data['admin_reply'] ?? '', (int) $admin['id']);
            $this->respond(200, true, 'Đã lưu phản hồi.');
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[OA\Delete(path: "/api/admin/contacts/{id}", tags: ["Contact"], summary: "Xóa liên hệ",
        security: [["sessionCookie" => []]],
        parameters: [new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer"))],
        responses: [
            new OA\Response(response: 200, description: "Đã xóa", content: new OA\JsonContent(ref: "#/components/schemas/ApiMessage")),
            new OA\Response(response: 404, description: "Không tìm thấy"),
        ])]
    #[Route('DELETE', '/api/admin/contacts/{id}')]
    public function destroy(int $id): never
    {
        try {
            $this->requireAdmin();
            $this->contacts->delete($id);
            $this->respond(200, true, 'Đã xóa liên hệ.');
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    private function serialize(ContactMessage $c): array
    {
        return [
            'id' => $c->id,
            'fullName' => $c->fullName,
            'email' => $c->email,
            'phone' => $c->phone,
            'subject' => $c->subject,
            'message' => $c->message,
            'status' => $c->status->value,
            'adminReply' => $c->adminReply,
            'repliedBy' => $c->repliedBy,
            'repliedAt' => $c->repliedAt,
            'createdAt' => $c->createdAt,
            'updatedAt' => $c->updatedAt,
        ];
    }
}
