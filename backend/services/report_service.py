"""
Report Service - generates PDF reports using ReportLab.
"""
import os
from datetime import datetime
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, 
    HRFlowable, PageBreak
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT

REPORTS_DIR = "reports"


def generate_pdf_report(state: dict) -> str:
    """Generate a comprehensive PDF report and return file path."""
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"ml_report_{timestamp}.pdf"
    filepath = os.path.join(REPORTS_DIR, filename)

    doc = SimpleDocTemplate(
        filepath,
        pagesize=A4,
        rightMargin=0.75 * inch,
        leftMargin=0.75 * inch,
        topMargin=1 * inch,
        bottomMargin=1 * inch
    )

    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Title'],
        fontSize=24,
        spaceAfter=20,
        textColor=colors.HexColor('#6366f1'),
        alignment=TA_CENTER
    )
    h1_style = ParagraphStyle(
        'CustomH1',
        parent=styles['Heading1'],
        fontSize=16,
        spaceBefore=15,
        spaceAfter=8,
        textColor=colors.HexColor('#4f46e5')
    )
    h2_style = ParagraphStyle(
        'CustomH2',
        parent=styles['Heading2'],
        fontSize=13,
        spaceBefore=10,
        spaceAfter=5,
        textColor=colors.HexColor('#6366f1')
    )
    body_style = ParagraphStyle(
        'CustomBody',
        parent=styles['Normal'],
        fontSize=10,
        spaceAfter=4,
        leading=16
    )
    
    story = []
    
    # Title
    story.append(Paragraph("Predictive Modeling Report", title_style))
    story.append(Paragraph(f"Generated: {datetime.now().strftime('%B %d, %Y at %H:%M')}", styles['Normal']))
    story.append(Spacer(1, 0.3 * inch))
    story.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor('#6366f1')))
    story.append(Spacer(1, 0.2 * inch))

    # 1. Dataset Summary
    story.append(Paragraph("1. Dataset Summary", h1_style))
    df_info = state.get("dataset_info", {})
    if df_info:
        shape = df_info.get("shape", {})
        data = [
            ["Property", "Value"],
            ["Filename", df_info.get("filename", "N/A")],
            ["Rows", str(shape.get("rows", "N/A"))],
            ["Columns", str(shape.get("columns", "N/A"))],
            ["Total Missing Values", str(df_info.get("total_missing", 0))],
            ["Duplicate Records", str(df_info.get("duplicates", 0))],
            ["Memory Usage", f"{df_info.get('memory_kb', 0)} KB"],
        ]
        t = Table(data, colWidths=[2.5 * inch, 4 * inch])
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#6366f1')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#f8f9ff'), colors.white]),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e0e0e0')),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('PADDING', (0, 0), (-1, -1), 8),
        ]))
        story.append(t)
    story.append(Spacer(1, 0.2 * inch))

    # 2. Preprocessing Steps
    story.append(Paragraph("2. Preprocessing Steps Applied", h1_style))
    prep_log = state.get("preprocessing_log", [])
    if prep_log:
        for step in prep_log:
            story.append(Paragraph(f"• {step}", body_style))
    else:
        story.append(Paragraph("No preprocessing steps applied.", body_style))
    story.append(Spacer(1, 0.2 * inch))

    # 3. Feature Selection
    story.append(Paragraph("3. Feature Selection", h1_style))
    story.append(Paragraph(f"Target Column: {state.get('target_column', 'Not selected')}", body_style))
    features = state.get("feature_columns", [])
    story.append(Paragraph(f"Feature Columns ({len(features)}): {', '.join(features)}", body_style))
    story.append(Paragraph(f"Task Type: {state.get('task_type', 'Not determined')}", body_style))
    story.append(Spacer(1, 0.2 * inch))

    # 4. Train-Test Split
    split = state.get("split_params", {})
    if split:
        story.append(Paragraph("4. Train-Test Split", h1_style))
        story.append(Paragraph(f"Training Size: {split.get('train_size', 0)*100:.0f}%", body_style))
        story.append(Paragraph(f"Testing Size: {split.get('test_size', 0)*100:.0f}%", body_style))
        story.append(Paragraph(f"Random State: {split.get('random_state', 42)}", body_style))
        story.append(Paragraph(f"Shuffle: {split.get('shuffle', True)}", body_style))
        story.append(Spacer(1, 0.2 * inch))

    # 5. Model Evaluation Results
    story.append(Paragraph("5. Model Evaluation Results", h1_style))
    trained_models = state.get("trained_models", {})
    if trained_models:
        for name, info in trained_models.items():
            story.append(Paragraph(name, h2_style))
            metrics = info.get("metrics", {})
            story.append(Paragraph(f"Training Time: {info.get('training_time', 0)} seconds", body_style))
            if metrics:
                metric_data = [["Metric", "Value"]] + [[k, str(v)] for k, v in metrics.items()]
                t = Table(metric_data, colWidths=[3 * inch, 3 * inch])
                t.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#8b5cf6')),
                    ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
                    ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                    ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#faf5ff'), colors.white]),
                    ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e0e0e0')),
                    ('FONTSIZE', (0, 0), (-1, -1), 10),
                    ('PADDING', (0, 0), (-1, -1), 8),
                ]))
                story.append(t)
            story.append(Spacer(1, 0.1 * inch))
    else:
        story.append(Paragraph("No models trained yet.", body_style))

    story.append(Spacer(1, 0.2 * inch))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#e0e0e0')))
    story.append(Spacer(1, 0.1 * inch))
    story.append(Paragraph("Report generated by Predictive Modeling Using Machine Learning Platform", 
                           ParagraphStyle('Footer', parent=styles['Normal'], fontSize=8, 
                                        textColor=colors.gray, alignment=TA_CENTER)))

    doc.build(story)
    return filepath
