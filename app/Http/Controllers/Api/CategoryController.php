<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    // 2a. Daftar semua kategori (beserta jumlah bukunya)
    public function index()
    {
        return response()->json(Category::withCount('books')->get());
    }

    // 2b. Tambah kategori baru (slug dibuat otomatis dari nama jika tidak dikirim)
    public function store(Request $request)
    {
        $request->merge([
            'slug' => $request->input('slug') ?: Str::slug((string) $request->input('name')),
        ]);

        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:categories,name',
            'slug' => 'required|string|max:255|unique:categories,slug',
        ]);

        $category = Category::create($validated);

        return response()->json($category, 201);
    }

    // 2c. Hapus kategori (relasi di tabel pivot ikut terhapus lewat cascade)
    public function destroy(Category $category)
    {
        $category->delete();

        return response()->json(['message' => 'Kategori berhasil dihapus']);
    }
}