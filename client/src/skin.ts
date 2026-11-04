import type { WmSkin } from '@widget_manager/skin/contract';
import { Button } from './ui/components/button';
import { confirmDialog } from './ui/components/confirm';
import { Check } from './ui/components/controls';
import { Dropdown } from './ui/components/dropdown';
import { EasyColor } from './ui/components/easy_color';
import { EasyNumber } from './ui/components/easy_number';
import { Field, Input, Textarea } from './ui/components/field';
import { glass } from './ui/components/glass';
import { Modal } from './ui/components/modal';
import { Pager } from './ui/components/pager';
import { Popover } from './ui/components/popover';
import { Card, PageTitle } from './ui/components/primitives';

// __PROJECT_NAME__'s skin, as the widget manager sees it: Glassomorphic, made of __PROJECT_NAME__'s own glass
// components (src/ui). App.tsx hands it in with <SkinProvider>.
export const appSkin: WmSkin = {
  id: 'glassomorphic',
  name: 'Glassomorphic',
  paintSurface: glass,
  Button,
  Input: Input as WmSkin['Input'],
  Textarea: Textarea as WmSkin['Textarea'],
  Field,
  Dropdown,
  Popover,
  Modal,
  Check,
  EasyNumber,
  EasyColor,
  Pager,
  Card,
  PageTitle,
  confirm: confirmDialog,
};
