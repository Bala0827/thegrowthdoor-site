<?php header('Content-Type: text/plain'); echo 'php-ok gd='.(function_exists('imagecreatetruecolor')?'yes':'no').' freetype='.(function_exists('imagettftext')?'yes':'no');
