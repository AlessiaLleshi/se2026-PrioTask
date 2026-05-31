<?php

use PHPUnit\Framework\TestCase;

class BackendStructureTest extends TestCase
{
    private string $taskPath = __DIR__ . '/../../backend/api/tasks/';

    public function testTaskBackendFilesExist(): void
    {
        $this->assertFileExists($this->taskPath . 'create_task.php');
        $this->assertFileExists($this->taskPath . 'update_task.php');
        $this->assertFileExists($this->taskPath . 'delete_task.php');
    }

    public function testCreateTaskUsesInsertQuery(): void
    {
        $content = file_get_contents($this->taskPath . 'create_task.php');

        $this->assertStringContainsString('INSERT INTO tasks', $content);
        $this->assertStringContainsString('bind_param', $content);
        $this->assertStringContainsString('json_encode', $content);
    }

    public function testUpdateTaskUsesUpdateQuery(): void
    {
        $content = file_get_contents($this->taskPath . 'update_task.php');

        $this->assertStringContainsString('UPDATE tasks', $content);
        $this->assertStringContainsString('addActivity', $content);
        $this->assertStringContainsString('createNotification', $content);
    }

    public function testDeleteTaskUsesDeleteQuery(): void
    {
        $content = file_get_contents($this->taskPath . 'delete_task.php');

        $this->assertStringContainsString('DELETE FROM tasks', $content);
        $this->assertStringContainsString('bind_param', $content);
        $this->assertStringContainsString('json_encode', $content);
    }
}