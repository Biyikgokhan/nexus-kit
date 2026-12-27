import {localAssistant} from './provider.mjs';
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { readyRuntimePlugin } from '../lib/ready-site-build.mjs';
export default defineConfig({ plugins:[readyRuntimePlugin(),localAssistant()], root:fileURLToPath(new URL('.',import.meta.url)), base:'./', server:{cors:false,host:'127.0.0.1',port:5195,strictPort:true}, build:{outDir:'../dist-wizard',emptyOutDir:true} });
