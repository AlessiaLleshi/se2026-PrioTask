<?php

use PHPUnit\Framework\TestCase;

class TaskEndpointIntegrationTest extends TestCase
{
  private const BASE_URL = 'http://localhost:8000/taskboard/backend/api/tasks';
  private const LOGIN_URL = 'http://localhost:8000/taskboard/backend/api/auth/login.php';

  private const DELETE_ENDPOINT = '/delete_task.php';

  private static string $cookieFile;

  private mysqli $conn;

  protected function setUp(): void
  {
    self::$cookieFile = sys_get_temp_dir() . '/priotask_test_cookie.txt';

    $this->conn = new mysqli('localhost', 'root', '', 'priotask');

    if ($this->conn->connect_error) {
      $this->fail('Database connection failed: ' . $this->conn->connect_error);
    }
  }

  protected function tearDown(): void
  {
    if (isset($this->conn)) {
      $this->conn->close();
    }
  }

  private function loginAsManager(): void
  {
      $ch = curl_init(self::LOGIN_URL);
  
      curl_setopt_array($ch, [
          CURLOPT_RETURNTRANSFER => true,
          CURLOPT_POST => true,
          CURLOPT_COOKIEJAR => self::$cookieFile,
          CURLOPT_COOKIEFILE => self::$cookieFile,
          CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
          CURLOPT_POSTFIELDS => json_encode([
              'email' => 'manager@test.com',
              'password' => 'Password123'
          ]),
      ]);
  
      $response = curl_exec($ch);
      $curlError = curl_error($ch);
      $curlErrno = curl_errno($ch);
      $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
  
      curl_close($ch);
  
      $this->assertSame(
          0,
          $curlErrno,
          "cURL error: " . $curlError
      );
  
      $this->assertNotFalse($response);
  
      $json = json_decode($response, true);
  
      $this->assertTrue(
          $httpCode >= 200 && $httpCode < 400,
          "Login failed. HTTP code: {$httpCode}. Response: {$response}"
      );
  
      $this->assertIsArray($json, "Login response is not valid JSON. Response: {$response}");
  
      $this->assertTrue(
          ($json['success'] ?? false) === true,
          "Login was not successful. Response: {$response}"
      );
  }

  private function request(string $method, string $endpoint, array $data = []): array
  {
    $ch = curl_init(self::BASE_URL . $endpoint);

    $options = [
      CURLOPT_RETURNTRANSFER => true,
      CURLOPT_CUSTOMREQUEST => $method,
      CURLOPT_COOKIEJAR => self::$cookieFile,
      CURLOPT_COOKIEFILE => self::$cookieFile,
      CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
    ];

    if (!empty($data)) {
      $options[CURLOPT_POSTFIELDS] = json_encode($data);
    }

    curl_setopt_array($ch, $options);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

    curl_close($ch);

    return [
      'status' => $httpCode,
      'raw' => $response,
      'json' => json_decode($response, true)
    ];
  }

  public function testCreateUpdateAndDeleteTask(): void
  {
    $this->loginAsManager();

    // 1. Create task
    $createResponse = $this->request('POST', '/create_task.php', [
      'project_id' => 1,
      'title' => 'PHPUnit Test Task',
      'description' => 'Task created during automated PHPUnit integration test.',
      'priority' => 'high',
      'status' => 'todo',
      'assigned_to' => 2,
      'reviewer_id' => 3,
      'due_date' => '2026-06-30',
      'label_ids' => []
    ]);

    $this->assertIsArray($createResponse['json']);
    $this->assertTrue($createResponse['json']['success'] ?? false);

    $taskId = (int) $createResponse['json']['task_id'];

    $createdTask = $this->conn
      ->query("SELECT * FROM tasks WHERE task_id = {$taskId}")
      ->fetch_assoc();

    $this->assertNotNull($createdTask);
    $this->assertEquals('PHPUnit Test Task', $createdTask['title']);
    $this->assertEquals('high', $createdTask['priority']);
    $this->assertEquals('todo', $createdTask['status']);

    // 2. Update task
    $updateResponse = $this->request('POST', '/update_task.php', [
      'task_id' => $taskId,
      'project_id' => 1,
      'title' => 'Updated PHPUnit Test Task',
      'description' => 'Task updated during automated PHPUnit integration test.',
      'priority' => 'medium',
      'status' => 'in_progress',
      'assigned_to' => 2,
      'reviewer_id' => 3,
      'due_date' => '2026-07-01',
      'label_ids' => []
    ]);

    $this->assertIsArray($updateResponse['json']);
    $this->assertTrue($updateResponse['json']['success'] ?? false);

    $updatedTask = $this->conn
      ->query("SELECT * FROM tasks WHERE task_id = {$taskId}")
      ->fetch_assoc();

    $this->assertNotNull($updatedTask);
    $this->assertEquals('Updated PHPUnit Test Task', $updatedTask['title']);
    $this->assertEquals('medium', $updatedTask['priority']);
    $this->assertEquals('in_progress', $updatedTask['status']);

    // 3. Delete task
    $deleteResponse = $this->request('POST', self::DELETE_ENDPOINT, [
      'task_id' => $taskId
    ]);

    $this->assertIsArray($deleteResponse['json']);
    $this->assertTrue($deleteResponse['json']['success'] ?? false);

    $deletedTask = $this->conn
      ->query("SELECT * FROM tasks WHERE task_id = {$taskId}")
      ->fetch_assoc();

    $this->assertNull($deletedTask);
  }
}
