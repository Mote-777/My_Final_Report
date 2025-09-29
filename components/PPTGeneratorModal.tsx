
import React, { useState, useEffect } from 'react';
import type { ReportTemplate, PptTheme, FormField } from '../types';
import { FieldType } from '../types';
import { pngPalettes } from './pptThemes';
import { modernPalettes, getModernAIPrompts, getGradientStyle } from './modernThemes';
import { GoogleGenAI, Modality } from "@google/genai";

declare const PptxGenJS: any;

interface PPTGeneratorModalProps {
  template: ReportTemplate;
  formData: any;
  onClose: () => void;
}

type PhotoOption = 'original' | 'enhanced' | 'remove_bg';
type AiVisualStyle = 'minimalist' | 'photorealistic' | 'cartoon' | '3d-render' | 'animated-vector';
type AspectRatio = '16:9' | '4:3' | '1:1';
type ThemeType = 'traditional' | 'modern';

// Template-specific slide structures
type TemplateType = 'sermons' | 'marketing' | 'leadership' | 'engineering' | 'students' | 'consulting' | 'hr' | 'operations' | 'finance' | 'education' | 'church' | 'general';

interface SlideStructure {
  slides: Array<{
    type: 'scripture' | 'story' | 'appeal' | 'product-showcase' | 'analysis' | 'call-to-action' | 'mission' | 'strategy' | 'vision' | 'diagram' | 'workflow' | 'research' | 'project-report' | 'problem' | 'solution' | 'recommendation' | 'training' | 'onboarding' | 'workforce' | 'process-flow' | 'kpi-dashboard' | 'budget' | 'forecast' | 'financial-chart' | 'lesson-plan' | 'key-points' | 'summary' | 'data' | 'content';
    title: string;
    description: string;
  }>;
}

const templateTypeDescriptions: Record<TemplateType, string> = {
  sermons: 'Scripture slide, story slide, appeal slide',
  marketing: 'Product showcase, analysis, call-to-action',
  leadership: 'Mission, strategy, vision slides',
  engineering: 'Diagrams, workflow charts',
  students: 'Research/project report slides',
  consulting: 'Problem → Solution → Recommendation',
  hr: 'Training, onboarding, workforce slides',
  operations: 'Process flows, KPI dashboards',
  finance: 'Budget, forecast, financial charts',
  education: 'Lesson plans, key points, summary',
  church: 'Statistical overview, report content, summary',
  general: 'Content overview, data analysis, summary'
};

const templateTypeStructures: Record<TemplateType, SlideStructure> = {
  sermons: {
    slides: [
      { type: 'scripture', title: 'Scripture Foundation', description: 'Key biblical text and context' },
      { type: 'story', title: 'Illustration & Story', description: 'Real-life examples and narratives' },
      { type: 'appeal', title: 'Call to Action', description: 'Practical application and invitation' }
    ]
  },
  marketing: {
    slides: [
      { type: 'product-showcase', title: 'Product/Service Showcase', description: 'Features and benefits presentation' },
      { type: 'analysis', title: 'Market Analysis', description: 'Data-driven insights and trends' },
      { type: 'call-to-action', title: 'Call to Action', description: 'Next steps and engagement' }
    ]
  },
  leadership: {
    slides: [
      { type: 'mission', title: 'Mission & Purpose', description: 'Organizational mission and goals' },
      { type: 'strategy', title: 'Strategic Initiatives', description: 'Key strategies and implementation plans' },
      { type: 'vision', title: 'Vision & Future', description: 'Long-term vision and aspirations' }
    ]
  },
  engineering: {
    slides: [
      { type: 'diagram', title: 'System Diagrams', description: 'Technical architecture and design' },
      { type: 'workflow', title: 'Process Workflows', description: 'Step-by-step processes and procedures' }
    ]
  },
  students: {
    slides: [
      { type: 'research', title: 'Research Overview', description: 'Study objectives and methodology' },
      { type: 'project-report', title: 'Project Results', description: 'Findings and conclusions' }
    ]
  },
  consulting: {
    slides: [
      { type: 'problem', title: 'Problem Definition', description: 'Current challenges and issues' },
      { type: 'solution', title: 'Proposed Solutions', description: 'Recommended approaches and strategies' },
      { type: 'recommendation', title: 'Final Recommendations', description: 'Implementation roadmap and next steps' }
    ]
  },
  hr: {
    slides: [
      { type: 'training', title: 'Training Programs', description: 'Educational initiatives and development' },
      { type: 'onboarding', title: 'Onboarding Process', description: 'New employee integration' },
      { type: 'workforce', title: 'Workforce Analytics', description: 'Employee metrics and insights' }
    ]
  },
  operations: {
    slides: [
      { type: 'process-flow', title: 'Process Flows', description: 'Operational procedures and workflows' },
      { type: 'kpi-dashboard', title: 'KPI Dashboard', description: 'Key performance indicators and metrics' }
    ]
  },
  finance: {
    slides: [
      { type: 'budget', title: 'Budget Overview', description: 'Financial planning and allocation' },
      { type: 'forecast', title: 'Financial Forecast', description: 'Projected financial performance' },
      { type: 'financial-chart', title: 'Financial Analysis', description: 'Charts and financial data visualization' }
    ]
  },
  education: {
    slides: [
      { type: 'lesson-plan', title: 'Lesson Plans', description: 'Educational content and structure' },
      { type: 'key-points', title: 'Key Learning Points', description: 'Essential concepts and takeaways' },
      { type: 'summary', title: 'Summary & Review', description: 'Recap and reinforcement' }
    ]
  },
  church: {
    slides: [
      { type: 'data', title: 'Statistical Overview', description: 'Membership and financial data' },
      { type: 'content', title: 'Report Content', description: 'Detailed information and activities' },
      { type: 'summary', title: 'Summary & Actions', description: 'Key highlights and next steps' }
    ]
  },
  general: {
    slides: [
      { type: 'content', title: 'Content Overview', description: 'General information presentation' },
      { type: 'data', title: 'Data & Analysis', description: 'Key metrics and insights' },
      { type: 'summary', title: 'Summary', description: 'Key takeaways and conclusions' }
    ]
  }
};

// Function to determine template type based on template key/name
const getTemplateType = (template: ReportTemplate): TemplateType => {
  const templateName = template.name.toLowerCase();
  const templateKey = template.key.toLowerCase();
  
  if (templateName.includes('sermon') || templateName.includes('preaching') || templateName.includes('homily')) {
    return 'sermons';
  } else if (templateName.includes('marketing') || templateName.includes('promotion') || templateName.includes('campaign')) {
    return 'marketing';
  } else if (templateName.includes('leadership') || templateName.includes('executive') || templateName.includes('strategic')) {
    return 'leadership';
  } else if (templateName.includes('engineering') || templateName.includes('technical') || templateName.includes('development')) {
    return 'engineering';
  } else if (templateName.includes('student') || templateName.includes('academic') || templateName.includes('research')) {
    return 'students';
  } else if (templateName.includes('consulting') || templateName.includes('advisory') || templateName.includes('recommendation')) {
    return 'consulting';
  } else if (templateName.includes('hr') || templateName.includes('human resource') || templateName.includes('training') || templateName.includes('onboarding')) {
    return 'hr';
  } else if (templateName.includes('operations') || templateName.includes('operational') || templateName.includes('process')) {
    return 'operations';
  } else if (templateName.includes('finance') || templateName.includes('treasury') || templateName.includes('budget') || templateName.includes('financial')) {
    return 'finance';
  } else if (templateName.includes('education') || templateName.includes('lesson') || templateName.includes('curriculum')) {
    return 'education';
  } else if (templateName.includes('church') || templateName.includes('clerk') || templateName.includes('branch') || templateName.includes('adventist')) {
    return 'church';
  } else {
    return 'general';
  }
};

export const PPTGeneratorModal: React.FC<PPTGeneratorModalProps> = ({ template, formData, onClose }) => {
  const [themeType, setThemeType] = useState<ThemeType>('traditional');
  const [selectedTheme, setSelectedTheme] = useState<PptTheme>(pngPalettes[0]);
  const [photoOption, setPhotoOption] = useState<PhotoOption>('original');
  const [aiVisualStyle, setAiVisualStyle] = useState<AiVisualStyle>('minimalist');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [selectedTemplateType, setSelectedTemplateType] = useState<TemplateType>(getTemplateType(template));
  const [isAutoTemplateType, setIsAutoTemplateType] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Initializing...');
  const [ai, setAi] = useState<GoogleGenAI | null>(null);
  const [isPptxGenJsLoaded, setIsPptxGenJsLoaded] = useState(false);
  const [useModernAI, setUseModernAI] = useState(false);
  
  // Get slide structure based on selected template type
  const slideStructure = templateTypeStructures[selectedTemplateType];
  
  // Get current theme palette based on theme type
  const currentThemes = themeType === 'modern' ? modernPalettes : pngPalettes;
  
  // Update selected theme when theme type changes
  React.useEffect(() => {
    setSelectedTheme(currentThemes[0]);
  }, [themeType]);


  useEffect(() => {
    try {
      // Check for API key in environment variables (server-side recommended for production)
      const apiKey = process.env.GEMINI_API_KEY || 
                     process.env.REACT_APP_GEMINI_API_KEY;
      
      if (apiKey && apiKey.startsWith('AIza')) {
        setAi(new GoogleGenAI({ apiKey }));
        console.log("Gemini AI initialized successfully");
      } else {
        console.warn("Gemini API key not configured - AI features will be disabled");
        setAi(null);
        // Automatically disable modern AI if no API key
        setUseModernAI(false);
      }
    } catch (e) {
      console.error("Failed to initialize Gemini AI:", e);
      setAi(null);
      setUseModernAI(false);
    }

    if ((window as any).PptxGenJS) {
        setIsPptxGenJsLoaded(true);
        return;
    }
    const interval = setInterval(() => {
        if ((window as any).PptxGenJS) {
            setIsPptxGenJsLoaded(true);
            clearInterval(interval);
        }
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const generateAIIcon = async (prompt: string, isModern = false): Promise<string | null> => {
    if (!ai) {
        console.warn("GoogleGenAI not initialized. Skipping icon generation.");
        return null;
    }
    try {
        // Enhanced prompt for modern themes
        const enhancedPrompt = isModern && useModernAI ? 
            `${prompt} Create this with cutting-edge 2025 design trends: use advanced lighting, subtle gradients, modern geometric shapes, and sophisticated visual effects. Make it look premium and contemporary with depth and dimension.` : 
            prompt;
            
        console.log("Generating AI icon with enhanced prompt:", enhancedPrompt);
        const response = await ai.models.generateContent({
            model: "gemini-2.0-flash-preview-image-generation",
            contents: [{ role: "user", parts: [{ text: enhancedPrompt }] }],
            config: {
                responseModalities: [Modality.TEXT, Modality.IMAGE],
            },
        });

        const candidates = response.candidates;
        if (!candidates || candidates.length === 0) {
            console.warn("No candidates returned from AI image generation");
            return null;
        }

        const content = candidates[0].content;
        if (!content || !content.parts) {
            console.warn("No content parts returned from AI image generation");
            return null;
        }

        for (const part of content.parts) {
            if (part.text) {
                console.log("AI image generation response text:", part.text);
            } else if (part.inlineData && part.inlineData.data) {
                console.log("AI icon generated successfully");
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
    } catch (error) {
        console.error('Error generating AI icon:', error);
    }
    return null;
  };

  const processPhoto = async (base64PhotoWithPrefix: string): Promise<string> => {
    if (photoOption === 'original' || !ai) return base64PhotoWithPrefix;

    setLoadingMessage('Enhancing user photos...');
    const prompt = photoOption === 'enhanced' 
        ? 'Subtly enhance this photo by improving lighting, sharpening details, and balancing colors to look more professional. Do not crop or drastically alter the content.'
        : 'Isolate the main subject of this image and remove the background, making it transparent. The output should be a PNG with a transparent background.';

    const mimeType = base64PhotoWithPrefix.split(';')[0].split(':')[1];
    const base64Data = base64PhotoWithPrefix.split(',')[1];
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.0-flash-preview-image-generation',
            contents: [{ 
                role: "user", 
                parts: [
                    { inlineData: { mimeType, data: base64Data } },
                    { text: prompt }
                ] 
            }],
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });
        
        const candidates = response.candidates;
        if (!candidates || candidates.length === 0) {
            console.warn("No candidates returned from AI photo processing");
            return base64PhotoWithPrefix;
        }

        for (const part of candidates[0].content.parts) {
            if (part.inlineData) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
    } catch (error) {
        console.error('Error processing photo with Gemini:', error);
    }
    return base64PhotoWithPrefix; // Fallback to original
  };

  const handleExport = async () => {
    setIsLoading(true);

    try {
      const PptxGenJS = (window as any).PptxGenJS;
      if (!PptxGenJS) {
        throw new Error("PptxGenJS library not found on window object.");
      }
      let pptx = new PptxGenJS();
      
      switch (aspectRatio) {
        case '16:9': pptx.layout = 'LAYOUT_16x9'; break;
        case '4:3': pptx.layout = 'LAYOUT_4x3'; break;
        case '1:1':
            pptx.defineLayout({ name: 'SQUARE', width: 10, height: 10 });
            pptx.layout = 'SQUARE';
            break;
      }
      
      const p = selectedTheme.palette;
      
      setLoadingMessage('Generating AI title icon...');
      const isModernTheme = themeType === 'modern';
      const iconPrompt = isModernTheme && useModernAI ? 
        getModernAIPrompts(selectedTheme).iconPrompt.replace(/\{template\.name\}/g, template.name) :
        `A ${aiVisualStyle}, professional vector icon for a "${template.name}" report. Use a limited color palette of ${p.primary} and ${p.accent}. The icon should be on a transparent background.`;
      const titleIcon = await generateAIIcon(iconPrompt, isModernTheme && useModernAI);

      setLoadingMessage('Creating title slide...');
      const titleSlide = pptx.addSlide();
      
      // Apply modern background effects for modern themes
      if (isModernTheme) {
        // For modern themes, use a more sophisticated background approach
        // Since PptxGenJS may not support gradient objects directly, use solid color with modern styling
        titleSlide.background = { color: p.primary };
        
        // Add modern geometric accent elements for visual interest
        titleSlide.addShape(pptx.shapes.RECTANGLE, {
          x: '85%', y: '0%', w: '15%', h: '100%',
          fill: { color: p.accent, transparency: 85 },
          line: { color: 'transparent' }
        });
        titleSlide.addShape(pptx.shapes.CIRCLE, {
          x: '75%', y: '70%', w: '30%', h: '30%',
          fill: { color: p.secondary, transparency: 90 },
          line: { color: 'transparent' }
        });
      } else {
        titleSlide.background = { color: p.primary };
      }
      if(titleIcon) {
        titleSlide.addImage({ data: titleIcon, x: '5%', y: '35%', w: '10%', h: '15%' });
      }
      titleSlide.addText(template.title, {
        x: '17%', y: '30%', w: '78%', h: '25%',
        fontFace: 'Merriweather', fontSize: 36,
        color: p.text_light, bold: true, valign: 'middle'
      });

      const churchName = formData.header?.churchName || formData.generalInfo?.branchName || 'Adventist Church';
      const quarter = formData.header?.quarter || formData.generalInfo?.reportingQuarter || '';
      
      titleSlide.addText(`${churchName}\n${quarter}`, {
        x: '17%', y: '55%', w: '78%', h: '15%',
        fontFace: 'Roboto', fontSize: 20,
        color: p.text_light
      });
      
      // Create template-specific structure overview slide
      setLoadingMessage(`Creating ${selectedTemplateType} structure overview...`);
      const overviewSlide = pptx.addSlide();
      overviewSlide.background = { color: p.background };
      overviewSlide.addText(`${selectedTemplateType.charAt(0).toUpperCase() + selectedTemplateType.slice(1)} Presentation Structure`, {
        x: '5%', y: '5%', w: '90%', h: '15%',
        fontFace: 'Merriweather', fontSize: 28, color: p.primary, bold: true, valign: 'middle'
      });
      
      const structureText = slideStructure.slides.map((slide, index) => 
        `${index + 1}. ${slide.title}: ${slide.description}`
      ).join('\n');
      
      overviewSlide.addText(structureText, {
        x: '5%', y: '25%', w: '90%', h: '70%',
        fontFace: 'Roboto', fontSize: 16, color: p.text, valign: 'top'
      });
      
      // Process ALL sections directly from template - no grouping or skipping
      for (const [sIndex, section] of template.sections.entries()) {
        setLoadingMessage(`Processing section: ${section.title}...`);
        
        // Create a section header slide for EVERY section
        const sectionHeaderSlide = pptx.addSlide();
        
        // Apply modern design to section headers
        if (isModernTheme) {
          // Modern styling with solid background and geometric elements
          sectionHeaderSlide.background = { color: p.primary };
          
          // Add modern geometric accent shapes
          sectionHeaderSlide.addShape(pptx.shapes.RECTANGLE, {
            x: '70%', y: '10%', w: '25%', h: '80%',
            fill: { color: p.accent, transparency: 75 },
            line: { color: p.accent, width: 2 }
          });
          
          // Add triangular modern accent
          sectionHeaderSlide.addShape(pptx.shapes.RIGHT_TRIANGLE, {
            x: '0%', y: '0%', w: '15%', h: '15%',
            fill: { color: p.secondary, transparency: 80 },
            line: { color: 'transparent' }
          });
        } else {
          sectionHeaderSlide.background = { color: p.primary };
        }
        
        const sectionIconPrompt = isModernTheme && useModernAI ?
          getModernAIPrompts(selectedTheme).iconPrompt.replace(/icon/g, `section icon for "${section.title}" in a ${selectedTemplateType} context`) :
          `A ${aiVisualStyle}, professional vector icon for "${section.title}" in a ${selectedTemplateType} context. Use colors ${p.accent} and ${p.background}. Transparent background. Simple and clean.`;
        const sectionIcon = await generateAIIcon(sectionIconPrompt, isModernTheme && useModernAI);
        
        if (sectionIcon) {
          sectionHeaderSlide.addImage({ data: sectionIcon, x: '5%', y: '25%', w: '15%', h: '25%' });
        }
        
        sectionHeaderSlide.addText(section.title, {
          x: '22%', y: '35%', w: '73%', h: '30%',
          fontFace: 'Merriweather', fontSize: 28, color: p.text_light, bold: true, valign: 'middle'
        });

        // Process EVERY field in this section - no filtering or skipping
        for(const field of section.fields) {
          const value = formData[section.id]?.[field.id];
          
          // Create a slide for EVERY field, even if empty (to show the structure)
          const fieldSlide = pptx.addSlide();
          
          // Apply modern styling to content slides
          if (isModernTheme) {
            fieldSlide.background = { color: p.background };
            
            // Add modern accent border and design elements
            fieldSlide.addShape(pptx.shapes.RECTANGLE, {
              x: '1%', y: '1%', w: '98%', h: '98%',
              fill: { color: 'transparent' },
              line: { color: p.accent, width: 2 }
            });
            
            // Add modern corner accent
            fieldSlide.addShape(pptx.shapes.RECTANGLE, {
              x: '1%', y: '1%', w: '10%', h: '3%',
              fill: { color: p.accent },
              line: { color: 'transparent' }
            });
          } else {
            fieldSlide.background = { color: p.background };
          }
          fieldSlide.addText(`${section.title}`, { x: '5%', y: '3%', w: '90%', h: '7%', fontFace: 'Merriweather', fontSize: 14, color: p.secondary, bold: true });
          fieldSlide.addText(field.label, { x: '5%', y: '12%', w:'90%', h: '10%', fontFace: 'Roboto', fontSize: 20, color: p.primary, bold: true });
          
          // Handle each field type and show ALL data
          switch(field.type) {
              case FieldType.TEXT:
              case FieldType.TEXTAREA:
              case FieldType.NUMBER:
              case FieldType.DATE:
                   const displayValue = value ? String(value) : '[No data entered]';
                   fieldSlide.addText(displayValue, { x: '5%', y: '25%', w:'90%', h: '65%', fontFace: 'Roboto', fontSize: 16, color: p.text, valign: 'top' });
                   break;
              
              case FieldType.BULLET:
                   const bullets = (value as string[]) || [];
                   if (bullets.length > 0) {
                      const bulletPoints = bullets.map(b => b || '[Empty bullet point]');
                      fieldSlide.addText(bulletPoints.map(b => ({ text: b, options: { fontSize: 16 } })), { x: '5%', y: '25%', w:'90%', h: '65%', fontFace: 'Roboto', color: p.text, bullet: true });
                   } else {
                      fieldSlide.addText('[No bullet points entered]', { x: '5%', y: '25%', w:'90%', h: '65%', fontFace: 'Roboto', fontSize: 16, color: p.text, valign: 'top' });
                   }
                   break;

              case FieldType.TABLE:
                  const tableData = (value as any[]) || [];
                  const columns = field.columns || [];
                  
                  if (tableData.length > 0 && columns.length > 0) {
                    const keys = Object.keys(tableData[0]).filter(k => k !== 'photos' && k !== 'tooltips');
                    
                    // Check if it's numeric data for charting
                    const isPotentiallyNumeric = columns.length === 2 && tableData.every(row => {
                        const val = row[keys[1]];
                        return val !== null && val !== undefined && !isNaN(parseFloat(String(val).replace(/[^0-9.-]+/g, "")));
                    });

                    if (isPotentiallyNumeric && tableData.some(row => row[keys[1]])) {
                        const chartLabels = tableData.map(row => String(row[keys[0]] || 'No label'));
                        const chartValues = tableData.map(row => parseFloat(String(row[keys[1]] || '0').replace(/[^0-9.-]+/g, "")));
                        
                        const chartData = [{ name: field.label, labels: chartLabels, values: chartValues }];
                        fieldSlide.addChart(pptx.charts.BAR, chartData, { x: '5%', y: '25%', w: '90%', h: '70%', barDir: 'bar', valueBarColors: [p.primary, p.secondary, p.accent], showValue: true });
                    } else {
                        // Show ALL table data as table
                        let tableRows: any[][] = [columns.map(c => ({ text: c, options: { bold: true, fill: p.secondary, color: p.text_light } }))];
                        tableData.forEach(row => {
                            let rowData = keys.map(key => String(row[key] || '[Empty]'));
                            tableRows.push(rowData);
                        });
                        fieldSlide.addTable(tableRows, { x: '5%', y: '25%', w: '90%', h: '65%', autoPage: true, border: { type: 'solid', pt: 1, color: p.accent }, fontSize: 12 });
                    }

                    // Show ALL photos from table rows that have photos
                    if (field.hasPhotoUploads) {
                        for (const [rowIndex, row] of tableData.entries()) {
                            if (row.photos && row.photos.length > 0) {
                                const photoSlide = pptx.addSlide();
                                photoSlide.background = { color: p.background };
                                const firstColKey = keys[0];
                                const rowLabel = row[firstColKey] || `Row ${rowIndex + 1}`;
                                photoSlide.addText(`Photos for: ${rowLabel}`, { x: '5%', y: '3%', w: '90%', h: '10%', fontFace: 'Merriweather', fontSize: 18, color: p.secondary, bold: true });
                                
                                // Show ALL photos in this row
                                for (const [pIndex, photo] of (row.photos as string[]).entries()) {
                                    if (pIndex < 4) { // Limit to 4 per slide for layout
                                        const processedPhoto = await processPhoto(photo);
                                        const x = pIndex % 2 === 0 ? '5%' : '52.5%';
                                        const y = Math.floor(pIndex / 2) === 0 ? '15%' : '55%';
                                        photoSlide.addImage({ data: processedPhoto, x, y, w: '42.5%', h: '38%' });
                                    } else if (pIndex === 4) {
                                        // Create additional slides for more photos
                                        const additionalPhotoSlide = pptx.addSlide();
                                        additionalPhotoSlide.background = { color: p.background };
                                        additionalPhotoSlide.addText(`More Photos for: ${rowLabel}`, { x: '5%', y: '3%', w: '90%', h: '10%', fontFace: 'Merriweather', fontSize: 18, color: p.secondary, bold: true });
                                        const processedPhoto = await processPhoto(photo);
                                        additionalPhotoSlide.addImage({ data: processedPhoto, x: '5%', y: '15%', w: '42.5%', h: '38%' });
                                    }
                                }
                            }
                        }
                    }
                  } else {
                    fieldSlide.addText('[No table data entered]', { x: '5%', y: '25%', w:'90%', h: '65%', fontFace: 'Roboto', fontSize: 16, color: p.text, valign: 'top' });
                  }
                  break;

              case FieldType.PHOTOS:
                   const photos = (value as string[]) || [];
                   if (photos.length > 0) {
                       // Show ALL photos across multiple slides if needed
                       for (let photoIndex = 0; photoIndex < photos.length; photoIndex += 4) {
                           const currentSlide = photoIndex === 0 ? fieldSlide : pptx.addSlide();
                           if (photoIndex > 0) {
                               currentSlide.background = { color: p.background };
                               currentSlide.addText(`${field.label} (continued)`, { x: '5%', y: '12%', w:'90%', h: '10%', fontFace: 'Roboto', fontSize: 20, color: p.primary, bold: true });
                           }
                           
                           const photosOnThisSlide = photos.slice(photoIndex, photoIndex + 4);
                           for (const [index, photo] of photosOnThisSlide.entries()) {
                               const processedPhoto = await processPhoto(photo);
                               const x = index % 2 === 0 ? '5%' : '52.5%';
                               const y = Math.floor(index / 2) === 0 ? '25%' : '60%';
                               currentSlide.addImage({ data: processedPhoto, x, y, w: '42.5%', h: '35%', sizing: { type: 'contain', w: '42.5%', h: '35%' } });
                           }
                       }
                   } else {
                       fieldSlide.addText('[No photos uploaded]', { x: '5%', y: '25%', w:'90%', h: '65%', fontFace: 'Roboto', fontSize: 16, color: p.text, valign: 'top' });
                   }
                   break;

              case FieldType.SIGNATURE:
                   const sigData = value || { name: '', date: '' };
                   fieldSlide.addText('Name:', { x: '5%', y: '25%', w:'40%', h: '10%', fontFace: 'Roboto', fontSize: 16, color: p.text, bold: true });
                   fieldSlide.addText(sigData.name || '[Not signed]', { x: '5%', y: '35%', w:'40%', h: '10%', fontFace: 'Roboto', fontSize: 16, color: p.text });
                   fieldSlide.addText('Date:', { x: '55%', y: '25%', w:'40%', h: '10%', fontFace: 'Roboto', fontSize: 16, color: p.text, bold: true });
                   fieldSlide.addText(sigData.date || '[No date]', { x: '55%', y: '35%', w:'40%', h: '10%', fontFace: 'Roboto', fontSize: 16, color: p.text });
                   break;

              default:
                   fieldSlide.addText('[Field type not supported in PPT]', { x: '5%', y: '25%', w:'90%', h: '65%', fontFace: 'Roboto', fontSize: 16, color: p.text, valign: 'top' });
                   break;
          }
        }
      }

      setLoadingMessage('Finalizing presentation...');
      const thankYouSlide = pptx.addSlide();
      thankYouSlide.background = { color: p.primary };
      thankYouSlide.addText('Thank You', { x: '0%', y: '0%', w:'100%', h:'100%', align: 'center', valign: 'middle', fontFace: 'Merriweather', fontSize: 48, color: p.text_light });

      await pptx.writeFile({ fileName: `${template.key}-presentation.pptx` });

    } catch (error) {
      console.error('Error generating presentation:', error);
      alert('An error occurred while generating the presentation. Please check the console for details.');
    } finally {
      setIsLoading(false);
    }
  };

  const ratioClasses = {
      '16:9': 'aspect-video',
      '4:3': 'aspect-[4/3]',
      '1:1': 'aspect-square'
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 modal-overlay flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[95vh] lg:max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center p-3 lg:p-4 border-b">
          <h2 className="text-lg lg:text-xl font-bold text-[var(--brand-teal)]">Generate PowerPoint Presentation</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-2xl lg:text-3xl font-light">&times;</button>
        </div>

        {isLoading ? (
            <div className="flex-grow flex flex-col items-center justify-center text-center">
                <svg className="animate-spin h-12 w-12 text-[var(--brand-teal)]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                <p className="text-lg font-semibold mt-4 text-gray-700">Generating your presentation...</p>
                <p className="text-sm text-gray-500">{loadingMessage}</p>
            </div>
        ) : (
            <div className="flex-grow flex flex-col lg:flex-row overflow-hidden">
              <div className="w-full lg:w-1/3 p-4 lg:p-6 bg-gray-50 overflow-y-auto max-h-[50vh] lg:max-h-none">
                <h3 className="font-bold text-lg mb-4 text-gray-800">Customization Options</h3>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">Template Type Selection</label>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <label className="flex items-center cursor-pointer">
                          <input
                            type="radio"
                            name="templateTypeMode"
                            checked={isAutoTemplateType}
                            onChange={() => {
                              setIsAutoTemplateType(true);
                              setSelectedTemplateType(getTemplateType(template));
                            }}
                            className="form-radio text-[var(--brand-teal)] mr-2"
                          />
                          <span className="text-sm font-medium text-gray-700">Automatic Detection</span>
                        </label>
                        <label className="flex items-center cursor-pointer">
                          <input
                            type="radio"
                            name="templateTypeMode"
                            checked={!isAutoTemplateType}
                            onChange={() => setIsAutoTemplateType(false)}
                            className="form-radio text-[var(--brand-teal)] mr-2"
                          />
                          <span className="text-sm font-medium text-gray-700">Manual Selection</span>
                        </label>
                      </div>
                      
                      {isAutoTemplateType ? (
                        <div className="p-3 bg-gray-50 rounded-md border">
                          <p className="text-sm text-gray-700">
                            <span className="font-medium">Auto-detected:</span> {selectedTemplateType.charAt(0).toUpperCase() + selectedTemplateType.slice(1)}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {templateTypeDescriptions[selectedTemplateType]}
                          </p>
                        </div>
                      ) : (
                        <div className="relative">
                          <select
                            value={selectedTemplateType}
                            onChange={(e) => setSelectedTemplateType(e.target.value as TemplateType)}
                            className="w-full p-3 border border-gray-300 rounded-md bg-white text-gray-800 text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-[var(--brand-teal)] focus:border-transparent"
                          >
                            {Object.entries(templateTypeDescriptions).map(([key, description]) => (
                              <option key={key} value={key} className="text-gray-800">
                                {key.charAt(0).toUpperCase() + key.slice(1)}: {description}
                              </option>
                            ))}
                          </select>
                          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </div>
                        </div>
                      )}
                      
                      <p className="text-xs text-gray-500">
                        This determines the slide structure and organization style for your presentation.
                      </p>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Theme Style</label>
                    <div className="flex space-x-2 mb-3">
                      <button
                        type="button"
                        onClick={() => setThemeType('traditional')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                          themeType === 'traditional' 
                            ? 'bg-[var(--brand-teal)] text-white' 
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                      >
                        Traditional Themes
                      </button>
                      <button
                        type="button"
                        onClick={() => setThemeType('modern')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                          themeType === 'modern' 
                            ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white' 
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                      >
                        🚀 Modern 2025 Themes
                      </button>
                    </div>
                    
                    {themeType === 'modern' && (
                      <div className="mb-3 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-md border border-blue-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-sm font-medium text-blue-800">✨ Advanced AI Design</span>
                            <p className="text-xs text-blue-600">Enable cutting-edge 2025 design trends with Gemini AI</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={useModernAI}
                              onChange={(e) => setUseModernAI(e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-purple-600 peer-checked:to-blue-600"></div>
                          </label>
                        </div>
                      </div>
                    )}
                    
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {themeType === 'modern' ? 'Modern Color Palette' : 'Traditional Color Palette'}
                    </label>
                    <div className="relative">
                      <select
                        value={selectedTheme.key}
                        onChange={(e) => setSelectedTheme(currentThemes.find(p => p.key === e.target.value) || currentThemes[0])}
                        className="w-full p-3 border border-gray-300 rounded-md bg-white text-gray-800 text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-[var(--brand-teal)] focus:border-transparent"
                      >
                        {currentThemes.map(theme => (
                          <option key={theme.key} value={theme.key} className="text-gray-800">
                            {theme.name}
                          </option>
                        ))}
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center space-x-2">
                      <span className="text-xs text-gray-600">Color preview:</span>
                      <div className="flex space-x-1">
                        <div className="w-4 h-4 rounded border border-gray-300" style={{ backgroundColor: selectedTheme.palette.primary }}></div>
                        <div className="w-4 h-4 rounded border border-gray-300" style={{ backgroundColor: selectedTheme.palette.secondary }}></div>
                        <div className="w-4 h-4 rounded border border-gray-300" style={{ backgroundColor: selectedTheme.palette.accent }}></div>
                        <div className="w-4 h-4 rounded border border-gray-300" style={{ backgroundColor: selectedTheme.palette.background }}></div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">AI Visual Style</label>
                    <select
                      value={aiVisualStyle}
                      onChange={(e) => setAiVisualStyle(e.target.value as AiVisualStyle)}
                      className="w-full p-2 border border-gray-300 rounded-md bg-white text-gray-800 text-sm"
                    >
                      <option value="minimalist">Minimalist</option>
                      <option value="photorealistic">Photorealistic</option>
                      <option value="cartoon">Cartoon / Comic</option>
                      <option value="animated-vector">Animated / Vector</option>
                      <option value="3d-render">3D Render</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">Photo Options</label>
                    <div className="space-y-2">
                      <label className="flex items-center bg-white p-2 rounded border hover:bg-gray-50 cursor-pointer">
                        <input 
                          type="radio" 
                          name="photoOption" 
                          value="original" 
                          checked={photoOption === 'original'} 
                          onChange={() => setPhotoOption('original')} 
                          className="form-radio text-[var(--brand-teal)] mr-3" 
                        />
                        <span className="text-sm font-medium text-gray-800">Original Photos</span>
                      </label>
                      <label className="flex items-center bg-white p-2 rounded border hover:bg-gray-50 cursor-pointer">
                        <input 
                          type="radio" 
                          name="photoOption" 
                          value="enhanced" 
                          checked={photoOption === 'enhanced'} 
                          onChange={() => setPhotoOption('enhanced')} 
                          className="form-radio text-[var(--brand-teal)] mr-3" 
                        />
                        <span className="text-sm font-medium text-gray-800">Auto-Enhance (Gemini)</span>
                      </label>
                      <label className="flex items-center bg-white p-2 rounded border hover:bg-gray-50 cursor-pointer">
                        <input 
                          type="radio" 
                          name="photoOption" 
                          value="remove_bg" 
                          checked={photoOption === 'remove_bg'} 
                          onChange={() => setPhotoOption('remove_bg')} 
                          className="form-radio text-[var(--brand-teal)] mr-3" 
                        />
                        <span className="text-sm font-medium text-gray-800">Remove Background (Gemini)</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex-1 p-4 lg:p-6 flex flex-col items-center justify-center bg-white min-h-[40vh] lg:min-h-0">
                <h3 className="font-bold text-lg mb-4 text-gray-800">Theme Preview</h3>
                <div className={`w-full max-w-xs lg:max-w-md ${ratioClasses[aspectRatio]} rounded-lg shadow-lg p-3 lg:p-4 flex flex-col justify-between`} style={{ backgroundColor: selectedTheme.palette.primary }}>
                  <div>
                    <h4 className="text-sm lg:text-lg font-bold leading-tight" style={{ color: selectedTheme.palette.text_light }}>{template.title}</h4>
                    <p className="text-xs lg:text-sm mt-1" style={{ color: selectedTheme.palette.text_light }}>Theme: {selectedTheme.name}</p>
                  </div>
                  <div className="flex items-center gap-2 mt-2 lg:mt-3">
                    <div className="w-4 h-4 lg:w-6 lg:h-6 rounded" style={{ backgroundColor: selectedTheme.palette.secondary }}></div>
                    <div className="w-4 h-4 lg:w-6 lg:h-6 rounded" style={{ backgroundColor: selectedTheme.palette.accent }}></div>
                    <div className="w-4 h-4 lg:w-6 lg:h-6 rounded" style={{ backgroundColor: selectedTheme.palette.background }}></div>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2 lg:mt-3 text-center max-w-xs">This is a simplified preview of your selected color theme.</p>
                <p className="text-xs text-gray-500 text-center max-w-xs">The final presentation will include all your data and content.</p>
              </div>
            </div>
        )}

        <div className="p-3 lg:p-4 border-t border-gray-200 flex flex-col sm:flex-row sm:justify-end gap-2 sm:gap-0 bg-gray-50">
            <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md sm:mr-2 hover:bg-gray-300 transition duration-200 order-2 sm:order-1">Cancel</button>
            <button
                onClick={handleExport}
                disabled={isLoading || !isPptxGenJsLoaded}
                className="px-6 py-2 bg-orange-500 text-white font-bold rounded-md hover:bg-orange-600 transition duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed relative group order-1 sm:order-2"
                
            >
              {isLoading ? 'Generating...' : 'Export .pptx'}
              <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-2 py-1 bg-gray-700 text-white text-xs rounded-md opacity-0 group-disabled:group-hover:opacity-100 transition-opacity" role="tooltip">
                {
                    !isPptxGenJsLoaded ? "Presentation library is still loading..." 
                    : !ai ? "Basic PPT generation (AI features disabled without API key)"
                    : "Generate your presentation with AI enhancements"
                }
              </span>

            </button>
        </div>
      </div>
    </div>
  );
};
