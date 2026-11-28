<?php

namespace Tests\Feature;

use App\Models\Position;
use App\Models\Resume;
use App\Models\Skill;
use App\Models\Template;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ResumeStoreTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        $this->actingAs(User::factory()->create(), 'sanctum');
    }

    public function test_resume_is_stored_with_contacts_and_blocks(): void
    {
        $position = Position::query()->create(['name' => 'Backend Developer']);
        $skill = Skill::query()->create(['name' => 'PHP']);
        $template = $this->template();

        $response = $this->postJson('/api/resume', [
            'name' => 'Юрова Юлия',
            'email' => 'yulia@example.com',
            'phone' => '+375 (29) 123-45-67',
            'city' => 'Гродно',
            'position_id' => $position->id,
            'template_id' => $template->id,
            'skill_ids' => [$skill->id],
            'summary' => 'Разрабатываю серверные приложения.',
            'experience' => [[
                'company' => 'Acme',
                'role' => 'Стажёр',
                'period' => '2024 — 2025',
                'description' => 'Писала API на Laravel.',
            ]],
            'education' => [[
                'institution' => 'ГрГУ им. Янки Купалы',
                'specialty' => 'Управление информационными ресурсами',
                'period' => '2022 — 2026',
            ]],
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.name', 'Юрова Юлия')
            ->assertJsonPath('data.city', 'Гродно')
            ->assertJsonPath('data.experience.0.company', 'Acme')
            ->assertJsonPath('data.education.0.institution', 'ГрГУ им. Янки Купалы')
            ->assertJsonPath('data.position.name', 'Backend Developer')
            ->assertJsonPath('data.template.slug', 'classic');

        $resume = Resume::query()->first();
        $this->assertNotNull($resume);
        $this->assertSame('yulia@example.com', $resume->email);
        $this->assertSame('Acme', $resume->experience[0]['company']);
        Storage::disk('local')->assertExists($resume->pdf_path);
        $this->assertStringStartsWith('%PDF', Storage::disk('local')->get($resume->pdf_path));

        $this->get('/api/resume/'.$resume->id.'/pdf')
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');
    }

    public function test_empty_experience_block_is_not_stored(): void
    {
        $position = Position::query()->create(['name' => 'Frontend Developer']);
        $skill = Skill::query()->create(['name' => 'React']);
        $template = $this->template('modern', 'Современный');

        $response = $this->postJson('/api/resume', [
            'name' => 'Анна',
            'email' => 'anna@example.com',
            'phone' => '+375 (29) 111-22-33',
            'city' => 'Минск',
            'position_id' => $position->id,
            'template_id' => $template->id,
            'skill_ids' => [$skill->id],
            'experience' => [[
                'company' => '',
                'role' => '',
                'period' => '',
                'description' => '',
            ]],
            'education' => [],
        ]);

        $response->assertCreated();
        $this->assertNull(Resume::query()->first()->experience);
        $this->assertNull(Resume::query()->first()->education);
    }

    public function test_resume_requires_contact_fields(): void
    {
        $response = $this->postJson('/api/resume', [
            'name' => '',
            'skill_ids' => [],
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'email', 'phone', 'city', 'position_id', 'skill_ids', 'template_id']);
    }

    public function test_custom_position_is_accepted_instead_of_dictionary(): void
    {
        $skill = Skill::query()->create(['name' => 'SQL']);
        $template = $this->template();
        $past = Position::query()->create(['name' => 'Backend Developer']);

        $response = $this->postJson('/api/resume', [
            'name' => 'Павел Кедало',
            'email' => 'kedalo@example.com',
            'phone' => '+375 (33) 364-53-63',
            'city' => 'Гродно',
            'position_custom' => 'Методист',
            'template_id' => $template->id,
            'skill_ids' => [$skill->id],
            'experience' => [[
                'company' => 'Сенла',
                'position_id' => $past->id,
                'role' => 'Backend Developer',
                'period' => '2021 — 2023',
                'description' => 'Занимался написанием микросервисов',
            ]],
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.position.name', 'Методист')
            ->assertJsonPath('data.experience.0.role', 'Backend Developer');

        $this->assertNull(Resume::query()->first()->position_id);
        $this->assertSame('Методист', Resume::query()->first()->position_custom);
    }

    public function test_phone_without_belarus_mask_is_rejected(): void
    {
        $response = $this->postJson('/api/resume', [
            'name' => 'Анна',
            'email' => 'anna@example.com',
            'phone' => '+375291112233',
            'city' => 'Минск',
            'position_custom' => 'Аналитик',
            'template_id' => $this->template()->id,
            'skill_ids' => [Skill::query()->create(['name' => 'Vue'])->id],
        ]);

        $response->assertUnprocessable()->assertJsonValidationErrors(['phone']);
    }

    public function test_inactive_template_is_rejected(): void
    {
        $template = $this->template();
        $template->update(['is_active' => false]);

        $response = $this->postJson('/api/resume', [
            'name' => 'Анна',
            'email' => 'anna@example.com',
            'phone' => '+375 (29) 111-22-33',
            'city' => 'Минск',
            'position_id' => Position::query()->create(['name' => 'QA Engineer'])->id,
            'template_id' => $template->id,
            'skill_ids' => [Skill::query()->create(['name' => 'Vue'])->id],
        ]);

        $response->assertUnprocessable()->assertJsonValidationErrors(['template_id']);
    }

    private function template(string $slug = 'classic', string $name = 'Классический'): Template
    {
        return Template::query()->create([
            'slug' => $slug,
            'name' => $name,
            'description' => 'Тестовый шаблон',
            'is_active' => true,
            'html' => '<p>{{ $resume["name"] }}</p>',
        ]);
    }
}
