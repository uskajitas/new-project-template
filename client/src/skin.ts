import type { WmSkin } from '@widget_manager/skin/contract';
import { Button } from '@skin/components/button';
import { confirmDialog } from '@skin/components/confirm';
import { Check } from '@skin/components/controls';
import { Dropdown } from '@skin/components/dropdown';
import { EasyColor } from '@skin/components/easy_color';
import { EasyNumber } from '@skin/components/easy_number';
import { Field, Input, Textarea } from '@skin/components/field';
import { glass } from '@skin/components/glass';
import { Modal } from '@skin/components/modal';
import { Pager } from '@skin/components/pager';
import { Popover } from '@skin/components/popover';
import { Card, PageTitle } from '@skin/components/primitives';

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
