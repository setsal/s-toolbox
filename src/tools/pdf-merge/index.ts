import { registerTool } from '../../core/registry';
import { PdfMergeIcon } from '../../shell/Icons';
import { PdfMergeTool } from './PdfMergeTool';

registerTool({
  id: 'pdf-merge',
  getName: (m) => m.pdfMergeName,
  getDescription: (m) => m.pdfMergeDesc,
  category: 'utility',
  icon: PdfMergeIcon,
  component: PdfMergeTool,
});
