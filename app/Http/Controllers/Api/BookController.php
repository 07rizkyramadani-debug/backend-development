<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Book;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class BookController extends Controller
{
    // 3a + 4a/4b/4c. Daftar buku (beserta penulis & kategori), dengan pencarian dan filter:
    //   ?search=laravel     -> cari di judul buku ATAU nama penulis
    //   ?category_id=2      -> filter berdasarkan kategori
    //   ?in_stock=1         -> hanya buku dengan stok > 0
    // Semua parameter boleh dikombinasikan.
    public function index(Request $request)
    {
        $books = Book::with('author', 'categories')
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->input('search');

                $query->where(function ($q) use ($search) {
                    $q->where('title', 'like', "%{$search}%")
                        ->orWhereHas('author', fn ($a) => $a->where('name', 'like', "%{$search}%"));
                });
            })
            ->when($request->filled('category_id'), function ($query) use ($request) {
                $query->whereHas('categories', fn ($c) => $c->where('categories.id', $request->input('category_id')));
            })
            ->when($request->boolean('in_stock'), fn ($query) => $query->where('stock', '>', 0))
            ->get();

        return response()->json($books);
    }

    // 4e. Daftar buku yang stoknya hampir habis (stok < 5)
    public function lowStock()
    {
        return response()->json(
            Book::with('author')->where('stock', '<', 5)->orderBy('stock')->get()
        );
    }

    // 3b. Tambah buku baru (memilih penulis dan kategori)
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'isbn' => 'required|string|unique:books',
            'published_year' => 'required|integer|min:1900|max:'.date('Y'),
            'price' => 'required|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'author_id' => 'required|exists:authors,id',
            'category_ids' => 'nullable|array',
            'category_ids.*' => 'integer|exists:categories,id',
        ]);

        $book = Book::create(collect($validated)->except('category_ids')->all());
        $book->categories()->sync($validated['category_ids'] ?? []);

        return response()->json($book->load('author', 'categories'), 201);
    }

    // 3c. Detail buku
    public function show(Book $book)
    {
        return response()->json($book->load('author', 'categories'));
    }

    // 3d. Update data buku (termasuk stok dan kategori)
    public function update(Request $request, Book $book)
    {
        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'isbn' => ['sometimes', 'string', Rule::unique('books', 'isbn')->ignore($book->id)],
            'published_year' => 'sometimes|integer|min:1900|max:'.date('Y'),
            'price' => 'sometimes|numeric|min:0',
            'stock' => 'sometimes|integer|min:0',
            'author_id' => 'sometimes|exists:authors,id',
            'category_ids' => 'sometimes|array',
            'category_ids.*' => 'integer|exists:categories,id',
        ]);

        $book->update(collect($validated)->except('category_ids')->all());

        if (array_key_exists('category_ids', $validated)) {
            $book->categories()->sync($validated['category_ids']);
        }

        return response()->json($book->load('author', 'categories'));
    }

    // 3e. Hapus buku
    public function destroy(Book $book)
    {
        $book->delete();

        return response()->json(['message' => 'Buku berhasil dihapus']);
    }
}