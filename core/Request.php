<?php
/**
 * Core HTTP Request Engine (Mendukung only(), all(), get(), Auto-Cast Numeric, & Validasi FormRequest)
 * core/Request.php
 */

class Request {
    protected array $data = [];

    protected array $autoNumericKeys = [
        'id',
        'user_id',
        'category_id',
        'per_page',
        'page',
    ];

    public function __construct(?array $overrideData = null) {
        if ($overrideData !== null) {
            foreach ($overrideData as $key => $value) {
                $this->data[$key] = $this->normalizeValue((string) $key, $value);
            }
            return;
        }

        $jsonInput = [];
        $raw = file_get_contents('php://input');
        if ($raw) {
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                $jsonInput = $decoded;
            }
        }

        $merged = array_merge($_GET, $_POST, $jsonInput);
        foreach ($merged as $key => $value) {
            $this->data[$key] = $this->normalizeValue((string) $key, $value);
        }
    }

    protected function normalizeValue(string $key, mixed $val, array $rules = []): mixed {
        if (is_string($val)) {
            $val = Security::sanitizeString($val, $key === 'password');
        }

        $isNumericRule = in_array('numeric', $rules, true)
            || in_array('integer', $rules, true)
            || in_array($key, $this->autoNumericKeys, true);

        if ($isNumericRule && $val !== null && $val !== '' && is_numeric($val)) {
            return str_contains((string) $val, '.') ? (float) $val : (int) $val;
        }

        return $val;
    }

    public function all(): array {
        return $this->data;
    }

    public function only(array $keys): array {
        $result = [];
        foreach ($keys as $key) {
            if (array_key_exists($key, $this->data)) {
                $result[$key] = $this->data[$key];
            }
        }
        return $result;
    }

    public function get(string $key, mixed $default = null): mixed {
        return $this->data[$key] ?? $default;
    }

    public function input(string $key, mixed $default = null): mixed {
        return $this->data[$key] ?? $default;
    }

    public function rules(): array {
        return [];
    }

    public function labels(): array {
        return [];
    }

    public function validated(): array {
        $rules = $this->rules();
        $labels = $this->labels();
        $validated = [];

        foreach ($rules as $field => $ruleString) {
            $ruleParts = array_filter(explode('|', $ruleString));
            $label = $labels[$field] ?? str_replace('_', ' ', $field);
            $rawVal = $this->data[$field] ?? null;

            $isEmpty = $rawVal === null || $rawVal === '';
            if ($isEmpty) {
                if (in_array('required', $ruleParts, true)) {
                    throw new InvalidArgumentException("Field {$label} wajib diisi.");
                }
                if (in_array('nullable', $ruleParts, true) && array_key_exists($field, $this->data)) {
                    $validated[$field] = null;
                }
                continue;
            }

            $value = $this->normalizeValue($field, $rawVal, $ruleParts);

            foreach ($ruleParts as $rule) {
                if ($rule === 'required' || $rule === 'nullable' || $rule === 'string') {
                    continue;
                }

                if ($rule === 'integer' && !is_int($value)) {
                    throw new InvalidArgumentException("Field {$label} harus berupa bilangan bulat.");
                }

                if ($rule === 'numeric' && !is_numeric($value)) {
                    throw new InvalidArgumentException("Field {$label} harus berupa angka.");
                }

                if (str_starts_with($rule, 'min:')) {
                    $min = (int) substr($rule, 4);
                    $len = is_int($value) || is_float($value) ? $value : mb_strlen((string) $value);
                    if ($len < $min) {
                        throw new InvalidArgumentException("Field {$label} minimal {$min} karakter.");
                    }
                }

                if (str_starts_with($rule, 'max:')) {
                    $max = (int) substr($rule, 4);
                    $len = is_int($value) || is_float($value) ? $value : mb_strlen((string) $value);
                    if ($len > $max) {
                        throw new InvalidArgumentException("Field {$label} maksimal {$max} karakter.");
                    }
                }

                if (str_starts_with($rule, 'in:')) {
                    $allowed = explode(',', substr($rule, 3));
                    if (!in_array((string) $value, $allowed, true)) {
                        throw new InvalidArgumentException("Nilai {$label} tidak valid.");
                    }
                }

                if (str_starts_with($rule, 'unique:')) {
                    $parts = explode(',', substr($rule, 7));
                    $table = $parts[0];
                    $column = $parts[1] ?? $field;
                    $ignoreId = isset($parts[2]) && $parts[2] !== '' ? (int) $parts[2] : null;
                    if ($this->recordExists($table, $column, $value, $ignoreId)) {
                        throw new InvalidArgumentException("Field {$label} sudah digunakan.");
                    }
                }

                if (str_starts_with($rule, 'exists:')) {
                    $parts = explode(',', substr($rule, 7));
                    $table = $parts[0];
                    $column = $parts[1] ?? 'id';
                    if (!$this->recordExists($table, $column, $value, null)) {
                        throw new InvalidArgumentException("Pilihan {$label} tidak ditemukan.");
                    }
                }
            }

            $validated[$field] = $value;
        }

        return $validated;
    }

    private function recordExists(string $table, string $column, mixed $value, ?int $ignoreId): bool {
        if (!preg_match('/^[a-zA-Z0-9_]+$/', $table) || !preg_match('/^[a-zA-Z0-9_]+$/', $column)) {
            return false;
        }

        $sql = "SELECT COUNT(*) FROM `{$table}` WHERE `{$column}` = :val";
        $params = ['val' => $value];

        if ($ignoreId !== null && $ignoreId > 0) {
            $sql .= ' AND `id` != :ignore_id';
            $params['ignore_id'] = $ignoreId;
        }

        $stmt = DB::connection()->prepare($sql);
        $stmt->execute($params);
        return (int) $stmt->fetchColumn() > 0;
    }
}
