<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Resume extends Model
{
    protected $fillable = [
        'user_id',
        'name',
        'email',
        'phone',
        'city',
        'position_id',
        'position_custom',
        'template_id',
        'skill_ids',
        'summary',
        'experience',
        'education',
        'pdf_path',
        'photo_path',
    ];

    protected $hidden = ['position_id'];

    protected $casts = [
        'skill_ids' => 'array',
        'experience' => 'array',
        'education' => 'array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function position(): BelongsTo
    {
        return $this->belongsTo(Position::class);
    }

    public function template(): BelongsTo
    {
        return $this->belongsTo(Template::class);
    }

    public function getSkillsAttribute(): array
    {
        return Skill::whereIn('id', $this->skill_ids ?? [])->get()->toArray();
    }
}
