import { registerTool } from '../../core/registry';
import { TwTransferIcon } from '../../shell/Icons';
import { TwTransferTool } from './TwTransferTool';

registerTool({
  id: 'tw-transfer',
  getName: (m) => m.twTransferName,
  getDescription: (m) => m.twTransferDesc,
  category: 'utility',
  icon: TwTransferIcon,
  component: TwTransferTool,
});
