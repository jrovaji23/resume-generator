<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Template extends Model
{
    protected $fillable = [
        'slug',
        'name',
        'description',
        'html',
        'is_active',
        'margin_mm',
        'font',
        'band_top',
        'band_bottom',
        'sidebar_width',
        'sidebar_color',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'margin_mm' => 'integer',
        'band_top' => 'integer',
        'band_bottom' => 'integer',
        'sidebar_width' => 'float',
    ];

    public function resumes(): HasMany
    {
        return $this->hasMany(Resume::class);
    }
}
