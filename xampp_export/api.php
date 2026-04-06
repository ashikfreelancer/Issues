<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

require 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

if ($method === 'OPTIONS') {
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

switch ($action) {
    case 'login':
        $email = $input['email'];
        $password = $input['password'];
        $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ? AND password = ?");
        $stmt->execute([$email, $password]);
        $user = $stmt->fetch();
        if ($user) {
            if (!$user['is_approved']) {
                http_response_code(403);
                echo json_encode(['error' => 'Pending approval']);
            } else {
                echo json_encode($user);
            }
        } else {
            http_response_code(401);
            echo json_encode(['error' => 'Invalid credentials']);
        }
        break;

    case 'register':
        $is_approved = ($input['role'] === 'super_admin') ? 1 : 0;
        $stmt = $pdo->prepare("INSERT INTO users (name, email, phone, password, role, branch_id, is_approved) VALUES (?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([
            $input['name'], 
            $input['email'], 
            $input['phone'], 
            $input['password'], 
            $input['role'], 
            $input['branchId'] ?? null,
            $is_approved
        ]);
        echo json_encode(['success' => true]);
        break;

    case 'get_users':
        $stmt = $pdo->query("SELECT * FROM users");
        echo json_encode($stmt->fetchAll());
        break;

    case 'approve_user':
        $stmt = $pdo->prepare("UPDATE users SET is_approved = 1 WHERE id = ?");
        $stmt->execute([$input['userId']]);
        echo json_encode(['success' => true]);
        break;

    case 'get_issues':
        $stmt = $pdo->query("SELECT * FROM issues ORDER BY created_at DESC");
        echo json_encode($stmt->fetchAll());
        break;

    case 'create_issue':
        $stmt = $pdo->prepare("INSERT INTO issues (branch_id, branch_name, title, description) VALUES (?, ?, ?, ?)");
        $stmt->execute([
            $input['branchId'],
            $input['branchName'],
            $input['title'],
            $input['description']
        ]);
        echo json_encode(['success' => true]);
        break;

    case 'approve_issue':
        $status = $input['status'];
        $approvedBy = $input['approvedBy'];
        $issueId = $input['issueId'];
        if ($status === 'admin_approved') {
            $stmt = $pdo->prepare("UPDATE issues SET status = ?, admin_approved_by = ? WHERE id = ?");
        } else {
            $stmt = $pdo->prepare("UPDATE issues SET status = ?, super_admin_approved_by = ? WHERE id = ?");
        }
        $stmt->execute([$status, $approvedBy, $issueId]);
        echo json_encode(['success' => true]);
        break;

    case 'reset_password':
        $stmt = $pdo->prepare("UPDATE users SET password = ? WHERE id = ?");
        $stmt->execute([$input['newPassword'], $input['userId']]);
        echo json_encode(['success' => true]);
        break;

    default:
        http_response_code(404);
        echo json_encode(['error' => 'Action not found']);
        break;
}
?>
