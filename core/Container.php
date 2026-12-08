<?php
/**
 * Core Dependency Injection Container (Auto-Wiring)
 * core/Container.php
 */

class Container {
    private static array $bindings = [];

    public static function bind(string $abstract, string|callable $concrete): void {
        self::$bindings[$abstract] = $concrete;
    }

    public static function resolve(string $abstract): object {
        $concrete = self::$bindings[$abstract] ?? $abstract;

        if (is_callable($concrete)) {
            return $concrete();
        }

        if (!class_exists($concrete)) {
            throw new RuntimeException("Class {$concrete} tidak ditemukan untuk resolusi DI.");
        }

        $reflector = new ReflectionClass($concrete);
        if (!$reflector->isInstantiable()) {
            throw new RuntimeException("Class {$concrete} tidak dapat diinstansiasi.");
        }

        $constructor = $reflector->getConstructor();
        if ($constructor === null) {
            return new $concrete();
        }

        $dependencies = [];
        foreach ($constructor->getParameters() as $parameter) {
            $type = $parameter->getType();
            if ($type instanceof ReflectionNamedType && !$type->isBuiltin()) {
                $dependencies[] = self::resolve($type->getName());
                continue;
            }

            if ($parameter->isDefaultValueAvailable()) {
                $dependencies[] = $parameter->getDefaultValue();
                continue;
            }

            throw new RuntimeException("Tidak dapat melakukan auto-wiring parameter \${$parameter->getName()} pada {$concrete}.");
        }

        return $reflector->newInstanceArgs($dependencies);
    }
}
