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

class AuthAndAdminTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
    }

    public function test_user_registers_and_receives_a_token(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Юлия',
            'email' => 'yulia@example.com',
            'password' => 'password1',
            'password_confirmation' => 'password1',
        ]);

        $response->assertCreated()
            ->assertJsonPath('user.email', 'yulia@example.com')
            ->assertJsonPath('user.role', 'user');

        $this->assertNotEmpty($response->json('token'));
    }

    public function test_resume_is_visible_only_to_its_owner(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $resume = $this->resumeFor($owner);

        $this->actingAs($owner, 'sanctum')
            ->getJson('/api/resume')
            ->assertOk()
            ->assertJsonPath('data.0.id', $resume->id);

        $this->actingAs($other, 'sanctum')
            ->getJson('/api/resume')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->actingAs($other, 'sanctum')
            ->get('/api/resume/'.$resume->id.'/pdf')
            ->assertForbidden();
    }

    public function test_admin_filters_resumes_and_can_log_in_as_user(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $owner = User::factory()->create();
        $position = Position::query()->create(['name' => 'Backend Developer']);
        $otherPosition = Position::query()->create(['name' => 'QA Engineer']);
        $template = Template::query()->create([
            'slug' => 'classic',
            'name' => 'Классический',
            'description' => 'Тест',
            'is_active' => true,
            'html' => '<p>{{ $resume["name"] }}</p>',
        ]);
        $this->resumeFor($owner, $position, $template);
        $this->resumeFor($owner, $otherPosition, $template);

        $this->actingAs($owner, 'sanctum')
            ->getJson('/api/admin/users')
            ->assertForbidden();

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/resumes?position_id='.$position->id.'&user_id='.$owner->id)
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.position.name', 'Backend Developer')
            ->assertJsonPath('data.0.user.id', $owner->id);

        $login = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/users/'.$owner->id.'/login');

        $login->assertOk()->assertJsonPath('user.id', $owner->id);
        $this->assertNotEmpty($login->json('token'));
    }

    public function test_admin_manages_positions_and_skills(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/admin/positions', ['name' => 'Аналитик'])
            ->assertForbidden();

        $created = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/positions', ['name' => 'Аналитик']);

        $created->assertCreated()->assertJsonPath('data.name', 'Аналитик');
        $positionId = $created->json('data.id');

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/positions', ['name' => 'Аналитик'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name']);

        $this->actingAs($admin, 'sanctum')
            ->patchJson('/api/admin/positions/'.$positionId, ['name' => 'Системный аналитик'])
            ->assertOk()
            ->assertJsonPath('data.name', 'Системный аналитик');

        $this->actingAs($admin, 'sanctum')
            ->deleteJson('/api/admin/positions/'.$positionId)
            ->assertOk();

        $this->assertDatabaseMissing('positions', ['id' => $positionId]);

        $skill = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/skills', ['name' => 'Laravel']);

        $skill->assertCreated();

        $this->getJson('/api/skills')
            ->assertOk()
            ->assertJsonFragment(['label' => 'Laravel', 'value' => $skill->json('data.id')]);
    }

    public function test_admin_previews_and_saves_template_html(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();
        $template = Template::query()->create([
            'slug' => 'classic',
            'name' => 'Классический',
            'description' => 'Тест',
            'is_active' => true,
            'html' => '<p>{{ $resume["name"] }}</p>',
        ]);

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/admin/templates/'.$template->id)
            ->assertForbidden();

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/templates/preview', [
                'html' => '<h1>{{ $resume["name"] }}</h1>',
            ])
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/templates/preview', [
                'html' => '@php echo 1; @endphp',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['html']);

        $created = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/templates', [
                'name' => 'Строгий',
                'slug' => 'Strict',
                'description' => 'Новый макет',
                'html' => '<p>{{ $resume["city"] }}</p>',
                'margin_mm' => 10,
                'font' => 'dejavuserif',
            ])
            ->assertCreated()
            ->assertJsonPath('data.slug', 'strict')
            ->assertJsonPath('data.margin_mm', 10);

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/admin/templates', [
                'name' => 'Чужой',
                'slug' => 'foreign',
                'description' => 'Нельзя',
                'html' => '<p>нет</p>',
            ])
            ->assertForbidden();

        $this->actingAs($admin, 'sanctum')
            ->patchJson('/api/admin/templates/'.$template->id, [
                'html' => '<p>{{ $resume["city"] }}</p>',
                'is_active' => false,
            ])
            ->assertOk()
            ->assertJsonPath('data.is_active', false);

        $this->actingAs($admin, 'sanctum')
            ->deleteJson('/api/admin/templates/'.$created->json('data.id'))
            ->assertOk();

        $this->assertDatabaseMissing('templates', ['slug' => 'strict']);
    }

    private function resumeFor(User $user, ?Position $position = null, ?Template $template = null): Resume
    {
        $position ??= Position::query()->create(['name' => 'Backend Developer']);
        $skill = Skill::query()->create(['name' => 'PHP '.$user->id.' '.$position->id]);
        $template ??= Template::query()->create([
            'slug' => 'classic',
            'name' => 'Классический',
            'description' => 'Тест',
            'is_active' => true,
            'html' => '<p>{{ $resume["name"] }}</p>',
        ]);

        $response = $this->actingAs($user, 'sanctum')->postJson('/api/resume', [
            'name' => $user->name,
            'email' => $user->email,
            'phone' => '+375 (29) 123-45-67',
            'city' => 'Гродно',
            'position_id' => $position->id,
            'template_id' => $template->id,
            'skill_ids' => [$skill->id],
        ]);

        $response->assertCreated();

        return Resume::query()->findOrFail($response->json('data.id'));
    }
}
