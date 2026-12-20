import { registerTool } from '../../core/registry';
import { CompressIcon } from '../../shell/Icons';
import { CompressTool } from './CompressTool';

registerTool({
  id: 'compress',
  getName: (m) => m.cmpName,
  getDescription: (m) => m.cmpDesc,
  category: 'image',
  icon: CompressIcon,
  component: CompressTool,
});
