import './dom';
import { Application } from '@nativescript/core';
import { startReactApp } from '@nativescript-community/react';
import { ShopShell } from './ui/ShopShell';

startReactApp({ Application, root: ShopShell });
