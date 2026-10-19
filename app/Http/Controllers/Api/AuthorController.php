<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Author;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AuthorController extends Controller
{
    // 1a. Daftar semua penulis (beserta jumlah bukunya)
    public function index()
    {
        return response()->json(Author::withCount('books')->get());
    }

    // 1b. Tambah penulis baru
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:authors,email',
            'bio' => 'nullable|string',
        ]);

        $author = Author::create($validated);

        return response()->json($author, 201);
    }

    // 1c. Detail penulis beserta daftar bukunya
    public function show(Author $author)
    {
        return response()->json($author->load('books'));
    }

    // 1d. Update data penulis
    public function update(Request $request, Author $author)
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => [
                'sometimes', 'email', 'max:255',
                Rule::unique('authors', 'email')->ignore($author->id),
            ],
            'bio' => 'nullable|string',
        ]);

        $author->update($validated);

        return response()->json($author);
    }

    // 1e. Hapus penulis (dengan konfirmasi bahwa buku terkait ikut terhapus)
    //     DELETE /api/authors/{id}                -> 409, minta konfirmasi
    //     DELETE /api/authors/{id}?confirm=true   -> terhapus
    public function destroy(Request $request, Author $author)
    {
        $totalBooks = $author->books()->count();

        if ($totalBooks > 0 && ! $request->boolean('confirm')) {
            return response()->json([
                'message' => "Penulis ini memiliki {$totalBooks} buku. "
                    .'Menghapus penulis akan ikut menghapus semua bukunya. '
                    .'Kirim ulang dengan ?confirm=true untuk melanjutkan.',
                'total_books' => $totalBooks,
            ], 409);
        }

        $author->delete(); // buku ikut terhapus lewat onDelete('cascade')

        return response()->json([
            'message' => 'Penulis berhasil dihapus',
            'deleted_books' => $totalBooks,
        ]);
    }
}