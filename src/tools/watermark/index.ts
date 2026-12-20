import { registerTool } from '../../core/registry';
import { WatermarkIcon } from '../../shell/Icons';
import { WatermarkTool } from './WatermarkTool';

registerTool({
  id: 'watermark',
  getName: (m) => m.wmName,
  getDescription: (m) => m.wmDesc,
  category: 'image',
  icon: WatermarkIcon,
  component: WatermarkTool,
});
