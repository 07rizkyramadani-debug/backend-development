<?php

use App\Http\Controllers\Api\AuthorController;
use App\Http\Controllers\Api\BookController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\StatisticController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Statistik (4d)
Route::get('statistics', StatisticController::class);

// Buku: route khusus harus SEBELUM apiResource agar "low-stock" tidak dianggap {book}
Route::get('books/low-stock', [BookController::class, 'lowStock']);
Route::apiResource('books', BookController::class);

// Penulis: CRUD lengkap
Route::apiResource('authors', AuthorController::class);

// Kategori: daftar, tambah, hapus
Route::apiResource('categories', CategoryController::class)->only(['index', 'store', 'destroy']);