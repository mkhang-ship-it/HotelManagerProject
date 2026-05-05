<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\File;

Route::get('/', function () {
    return view('welcome');
});

// Serve prototype HTML files
Route::get('/prototype/{filename}', function ($filename) {
    $path = public_path("prototype/{$filename}.html");
    
    if (!File::exists($path)) {
        abort(404, 'File not found');
    }
    
    return response()->file($path);
})->where('filename', 'index|admin');
