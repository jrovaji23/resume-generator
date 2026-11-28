<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreResumeRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $custom = $this->trimString('position_custom');
        $positionId = $this->input('position_id');

        if ($positionId !== null && $positionId !== '') {
            $custom = null;
        }

        $this->merge([
            'name' => $this->trimString('name'),
            'email' => $this->trimString('email'),
            'phone' => $this->trimString('phone'),
            'city' => $this->trimString('city'),
            'position_custom' => $custom,
            'summary' => $this->trimString('summary'),
            'photo' => $this->trimString('photo'),
            'experience' => $this->filledBlocks('experience'),
            'education' => $this->filledBlocks('education'),
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255'],
            'phone' => ['required', 'string', 'regex:/^\+375 \(\d{2}\) \d{3}-\d{2}-\d{2}$/'],
            'city' => ['required', 'string', 'max:120'],
            'position_id' => ['nullable', 'integer', 'exists:positions,id', 'required_without:position_custom'],
            'position_custom' => ['nullable', 'string', 'max:255', 'required_without:position_id'],
            'template_id' => ['required', 'integer', 'exists:templates,id,is_active,1'],
            'skill_ids' => ['required', 'array', 'min:1'],
            'skill_ids.*' => ['integer', 'exists:skills,id'],
            'summary' => ['nullable', 'string', 'max:2000'],
            'photo' => ['nullable', 'string', function (string $attribute, mixed $value, \Closure $fail): void {
                if (! is_string($value) || ! preg_match('#^data:image/(jpeg|jpg|png|webp);base64,#', $value)) {
                    $fail('Загрузите фото в формате JPG, PNG или WEBP.');

                    return;
                }

                $encoded = substr($value, (int) strpos($value, ',') + 1);
                $binary = base64_decode($encoded, true);

                if ($binary === false || strlen($binary) > 2 * 1024 * 1024) {
                    $fail('Фото должно быть не больше 2 МБ.');
                }
            }],
            'experience' => ['nullable', 'array', 'max:8'],
            'experience.*.company' => ['required', 'string', 'max:255'],
            'experience.*.position_id' => ['nullable', 'integer', 'exists:positions,id'],
            'experience.*.role' => ['required', 'string', 'max:255'],
            'experience.*.period' => ['required', 'string', 'max:100'],
            'experience.*.description' => ['nullable', 'string', 'max:2000'],
            'education' => ['nullable', 'array', 'max:8'],
            'education.*.institution' => ['required', 'string', 'max:255'],
            'education.*.specialty' => ['required', 'string', 'max:255'],
            'education.*.period' => ['required', 'string', 'max:100'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'name' => 'имя',
            'email' => 'электронная почта',
            'phone' => 'телефон',
            'city' => 'город',
            'position_id' => 'должность',
            'position_custom' => 'своя должность',
            'template_id' => 'шаблон',
            'skill_ids' => 'навыки',
            'skill_ids.*' => 'навык',
            'summary' => 'текст «О себе»',
            'photo' => 'фото',
            'experience' => 'опыт работы',
            'experience.*.company' => 'компания',
            'experience.*.position_id' => 'должность в месте работы',
            'experience.*.role' => 'должность в месте работы',
            'experience.*.period' => 'период работы',
            'experience.*.description' => 'описание обязанностей',
            'education' => 'образование',
            'education.*.institution' => 'учебное заведение',
            'education.*.specialty' => 'специальность',
            'education.*.period' => 'период обучения',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'phone.regex' => 'Введите номер в формате +375 (29) 000-00-00.',
            'skill_ids.min' => 'Выберите хотя бы один навык.',
        ];
    }

    private function trimString(string $key): ?string
    {
        $value = $this->input($key);

        if (! is_string($value)) {
            return null;
        }

        $trimmed = trim($value);

        return $trimmed === '' ? null : $trimmed;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function filledBlocks(string $key): array
    {
        $items = $this->input($key, []);

        if (! is_array($items)) {
            return [];
        }

        $filled = array_filter($items, function ($item) {
            if (! is_array($item)) {
                return false;
            }

            foreach ($item as $value) {
                if (is_string($value) && trim($value) !== '') {
                    return true;
                }
            }

            return false;
        });

        return array_values(array_map(function (array $item) {
            $trimmed = [];

            foreach ($item as $field => $value) {
                $trimmed[$field] = is_string($value) ? trim($value) : $value;
                if ($trimmed[$field] === '') {
                    $trimmed[$field] = null;
                }
            }

            return $trimmed;
        }, $filled));
    }
}
