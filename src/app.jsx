import { h, render } from 'preact';
import './ui/quotes.js';
import { Desk } from './desk.jsx';
import { dress, whoFromUrl } from './site.js';

const mount = document.getElementById('app');
mount.textContent = '';
dress(whoFromUrl());
render(<Desk />, mount);
