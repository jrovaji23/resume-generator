<?php

namespace App\Http\Resources;

use App\Models\Skill;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ResumeResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'has_photo' => filled($this->photo_path),
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'city' => $this->city,
            'summary' => $this->summary,
            'created_at' => $this->created_at?->format('d.m.Y H:i'),
            'experience' => $this->experience ?? [],
            'education' => $this->education ?? [],
            'position' => $this->position ? [
                'id' => $this->position->id,
                'name' => $this->position->name,
            ] : ($this->position_custom ? [
                'id' => null,
                'name' => $this->position_custom,
            ] : null),
            'user' => $this->user ? [
                'id' => $this->user->id,
                'name' => $this->user->name,
                'email' => $this->user->email,
            ] : null,
            'template' => $this->template ? [
                'id' => $this->template->id,
                'slug' => $this->template->slug,
                'name' => $this->template->name,
            ] : null,
            'skills' => Skill::query()
                ->whereIn('id', $this->skill_ids ?? [])
                ->get(['id', 'name']),
        ];
    }
}
