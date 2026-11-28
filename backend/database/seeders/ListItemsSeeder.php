<?php

namespace Database\Seeders;

use App\Models\Position;
use App\Models\Skill;
use Illuminate\Database\Seeder;

class ListItemsSeeder extends Seeder
{
    public function run(): void
    {
        $positions = [
            'Backend Developer',
            'Frontend Developer',
            'Fullstack Developer',
            'QA Engineer',
            'Project Manager',
        ];

        foreach ($positions as $name) {
            Position::query()->create(['name' => $name]);
        }

        $skills = [
            'React',
            'Vue',
            'Nuxt',
            'Javascript',
            'Typescript',
        ];

        foreach ($skills as $name) {
            Skill::query()->create(['name' => $name]);
        }
    }
}
