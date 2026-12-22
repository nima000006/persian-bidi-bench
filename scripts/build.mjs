import {build} from 'esbuild';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const bundle = await build({entryPoints:['src/app.tsx'],bundle:true,format:'iife',jsx:'automatic',write:false,minify:true,define:{'process.env.NODE_ENV':'"production"'}});
const js=bundle.outputFiles[0].text.replaceAll('</script','<\\/script');
const css=await readFile('src/style.css','utf8');
await mkdir('dist',{recursive:true});
await writeFile('dist/Persian-Bidi-Bench.html','<!doctype html>\n<html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Persian Bidi Bench</title><style>'+css+'</style><div id="root"></div><script>'+js+'</script></html>');
