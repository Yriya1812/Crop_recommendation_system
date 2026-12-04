"""
Crop Recommendation System — Streamlit frontend.

Design direction: an "agronomist's field ledger" — deep forest green, soil brown, and
wheat gold, with a live soil-nutrient ribbon that updates as the sliders move, and a
field-report-style result card. Calls the FastAPI backend's /predict endpoint.

Run locally with (after starting the FastAPI backend separately):
    streamlit run streamlit_app.py
"""

import os

import plotly.graph_objects as go
import requests
import streamlit as st

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------
API_URL = os.environ.get("CROP_API_URL", "http://127.0.0.1:8000")

st.set_page_config(
    page_title="Crop Recommendation System",
    page_icon="🌱",
    layout="wide",
    initial_sidebar_state="expanded",
)

# ---------------------------------------------------------------------------
# Design tokens
# ---------------------------------------------------------------------------
FOREST = "#1B4332"      # primary — deep forest green
LEAF = "#52B788"        # accent — fresh leaf green
SOIL = "#7F5539"        # secondary — warm soil brown
GOLD = "#E3B23C"        # highlight — ripe wheat gold
CREAM = "#FBF7EE"       # background — paper cream
INK = "#2B2118"         # text — charcoal ink
MUTED = "#8A7B6C"       # muted text

# Crops without a perfect emoji fall back to a generic sprout.
CROP_EMOJI = {
    "apple": "🍎", "banana": "🍌", "blackgram": "🫘", "chickpea": "🫘", "coconut": "🥥",
    "coffee": "☕", "cotton": "☁️", "grapes": "🍇", "jute": "🌿", "kidneybeans": "🫘",
    "lentil": "🫘", "maize": "🌽", "mango": "🥭", "mothbeans": "🫘", "mungbean": "🫘",
    "muskmelon": "🍈", "orange": "🍊", "papaya": "🍈", "pigeonpeas": "🫘",
    "pomegranate": "🌰", "rice": "🌾", "watermelon": "🍉",
}

# ---------------------------------------------------------------------------
# Global styling
# ---------------------------------------------------------------------------
st.markdown(f"""
<style>
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap');

html, body, [class*="css"] {{
    font-family: 'Inter', sans-serif;
    color: {INK} !important;
}}

/* ---- Force dark, legible text on all Streamlit widget labels & body text ----
   Streamlit's own generated classes can otherwise win the cascade and leave
   labels near-invisible against the cream background. Scoped to Streamlit's
   own containers only, so it doesn't touch our custom light-on-dark cards. */
[data-testid="stWidgetLabel"] p,
[data-testid="stWidgetLabel"] label,
[data-testid="stMarkdownContainer"] p,
[data-testid="stMarkdownContainer"] li,
.stSlider label {{
    color: {INK} !important;
}}

/* ---- Slider value bubble (the number that floats above the thumb) ----
   Recolor from Streamlit's default coral red to the theme's forest green. */
[data-testid="stThumbValue"],
div[data-baseweb="slider"] div[role="slider"] > div {{
    color: {FOREST} !important;
    font-weight: 700 !important;
}}


.stApp {{
    background: {CREAM};
}}

/* ---- Hero band ---- */
.field-hero {{
    background: linear-gradient(120deg, {FOREST} 0%, #2D6A4F 100%);
    border-radius: 18px;
    padding: 2.2rem 2.4rem;
    margin-bottom: 1.6rem;
    box-shadow: 0 8px 24px rgba(27, 67, 50, 0.18);
}}
.field-hero .eyebrow {{
    font-family: 'IBM Plex Mono', monospace;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    font-size: 0.72rem;
    color: {GOLD};
    margin-bottom: 0.5rem;
}}
.field-hero h1 {{
    font-family: 'Fraunces', serif;
    font-weight: 600;
    font-size: 2.4rem;
    color: #FBF7EE;
    margin: 0 0 0.5rem 0;
    line-height: 1.15;
}}
.field-hero p {{
    color: #D8E4DC !important;
    font-size: 1.02rem;
    max-width: 640px;
    margin: 0;
}}

/* ---- Section labels ---- */
.section-label {{
    font-family: 'IBM Plex Mono', monospace;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    font-size: 0.72rem;
    color: {SOIL};
    border-bottom: 1px solid #E4D9C7;
    padding-bottom: 0.4rem;
    margin: 0.4rem 0 1rem 0;
}}

/* ---- Cards ---- */
.ledger-card {{
    background: #FFFFFF;
    border: 1px solid #EDE3D3;
    border-radius: 14px;
    padding: 1.4rem 1.6rem;
    box-shadow: 0 2px 10px rgba(43, 33, 24, 0.04);
    margin-bottom: 1.2rem;
}}

/* ---- Sliders: recolor the track/thumb to the leaf accent ---- */
div[data-baseweb="slider"] div[role="slider"] {{
    background-color: {FOREST} !important;
    border-color: {FOREST} !important;
}}
div[data-testid="stSlider"] > div > div > div > div {{
    background: linear-gradient(90deg, {LEAF}, {FOREST}) !important;
}}

/* ---- Primary button ---- */
.stButton > button {{
    background: linear-gradient(120deg, {FOREST}, #2D6A4F);
    color: #FBF7EE;
    border: none;
    border-radius: 10px;
    padding: 0.75rem 1.2rem;
    font-weight: 600;
    font-size: 1.02rem;
    letter-spacing: 0.01em;
    transition: transform 0.15s ease, box-shadow 0.15s ease;
    box-shadow: 0 4px 14px rgba(27, 67, 50, 0.25);
}}
.stButton > button:hover {{
    transform: translateY(-1px);
    box-shadow: 0 6px 18px rgba(27, 67, 50, 0.32);
    color: #FBF7EE;
}}

/* ---- Tabs ---- */
button[data-baseweb="tab"] {{
    font-family: 'Inter', sans-serif;
    font-weight: 600;
    color: {MUTED};
}}
button[data-baseweb="tab"][aria-selected="true"] {{
    color: {FOREST};
}}
div[data-baseweb="tab-highlight"] {{
    background-color: {LEAF} !important;
}}

/* ---- Result hero ---- */
.result-card {{
    background: linear-gradient(135deg, {FOREST} 0%, #2D6A4F 60%, {LEAF} 140%);
    border-radius: 16px;
    padding: 1.8rem 2rem;
    color: #FBF7EE;
    box-shadow: 0 10px 28px rgba(27, 67, 50, 0.22);
    margin: 0.6rem 0 1.2rem 0;
}}
.result-card .eyebrow {{
    font-family: 'IBM Plex Mono', monospace;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    font-size: 0.7rem;
    color: {GOLD};
    margin-bottom: 0.3rem;
}}
.result-card .crop-name {{
    font-family: 'Fraunces', serif;
    font-weight: 700;
    font-size: 2.6rem;
    line-height: 1.1;
    margin: 0.1rem 0 0.6rem 0;
}}

/* ---- Confidence meter ---- */
.confidence-track {{
    background: rgba(251, 247, 238, 0.22);
    border-radius: 999px;
    height: 12px;
    width: 100%;
    overflow: hidden;
}}
.confidence-fill {{
    height: 100%;
    border-radius: 999px;
    background: linear-gradient(90deg, {GOLD}, #F4D58D);
    transition: width 0.7s cubic-bezier(0.22, 1, 0.36, 1);
}}

/* ---- Status badge ---- */
.status-badge {{
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 0.78rem;
    padding: 0.4rem 0.7rem;
    border-radius: 8px;
    font-weight: 600;
}}
.status-ok {{ background: rgba(82, 183, 136, 0.16); color: {LEAF}; }}
.status-bad {{ background: rgba(255, 138, 101, 0.16); color: #FF8A65; }}

/* ---- Sidebar & expander: deliberate dark forest panel ----
   Streamlit lets a visitor override the theme via its own Settings menu, and
   that per-browser choice can win over config.toml — so these are pinned with
   !important rather than left to the theme setting. */
[data-testid="stSidebar"] {{
    background-color: {FOREST} !important;
}}
[data-testid="stSidebar"] *:not(.status-badge):not(code) {{
    color: {CREAM} !important;
}}
[data-testid="stSidebar"] hr {{
    border-color: rgba(251, 247, 238, 0.18) !important;
}}

/* API URL code chip — explicit visible styling instead of Streamlit's default
   grey-on-grey, which is what made it unreadable before. */
[data-testid="stSidebar"] code {{
    background-color: rgba(251, 247, 238, 0.14) !important;
    color: {GOLD} !important;
    border: 1px solid rgba(251, 247, 238, 0.2) !important;
    border-radius: 5px !important;
    padding: 0.15rem 0.4rem !important;
    font-family: 'IBM Plex Mono', monospace !important;
}}

[data-testid="stExpander"] {{
    background-color: #16362D !important;
    border: 1px solid rgba(251, 247, 238, 0.14) !important;
    border-radius: 10px !important;
}}
[data-testid="stExpander"] summary,
[data-testid="stExpander"] summary * {{
    background-color: #16362D !important;
    color: {CREAM} !important;
}}
[data-testid="stExpanderDetails"] {{
    background-color: #16362D !important;
    color: {CREAM} !important;
}}
[data-testid="stExpanderDetails"] * {{
    color: #D8E4DC !important;
}}
[data-testid="stExpanderDetails"] strong {{
    color: {GOLD} !important;
}}
[data-testid="stExpanderDetails"] em {{
    color: {CREAM} !important;
}}
[data-testid="stExpanderDetails"] code {{
    background-color: rgba(251, 247, 238, 0.14) !important;
    color: {GOLD} !important;
    border-radius: 4px !important;
}}

footer, #MainMenu {{visibility: hidden;}}
</style>
""", unsafe_allow_html=True)

# ---------------------------------------------------------------------------
# Hero
# ---------------------------------------------------------------------------
st.markdown("""
<div class="field-hero">
    <div class="eyebrow">Field Ledger &middot; ML Crop Advisory</div>
    <h1>🌱 Crop Recommendation System</h1>
    <p>Enter your soil nutrient readings and local climate conditions — the model reads
    them the way an agronomist reads a field report, and recommends the crop most likely
    to thrive.</p>
</div>
""", unsafe_allow_html=True)

# ---------------------------------------------------------------------------
# Sidebar — backend status + about
# ---------------------------------------------------------------------------
with st.sidebar:
    st.markdown("#### Backend Status")
    try:
        health = requests.get(f"{API_URL}/health", timeout=3).json()
        if health.get("model_loaded"):
            st.markdown(
                f'<div class="status-badge status-ok">● Connected — '
                f'{health.get("num_classes")} crops loaded</div>',
                unsafe_allow_html=True,
            )
        else:
            st.markdown('<div class="status-badge status-bad">● Model not loaded</div>', unsafe_allow_html=True)
    except requests.exceptions.RequestException:
        st.markdown('<div class="status-badge status-bad">● API unreachable</div>', unsafe_allow_html=True)
        st.caption(f"Start it with `uvicorn main:app --reload` from `api/` (expected at `{API_URL}`).")

    st.caption(f"API URL: `{API_URL}`")
    st.divider()

    with st.expander("ℹ️ About this model", expanded=False):
        st.markdown(
            "- **Models:** Random Forest & XGBoost\n"
            "- **Classes:** 22 crops\n"
            "- **Features:** N, P, K, temperature, humidity, pH, rainfall\n"
            "- **Dataset:** Kaggle *Crop Recommendation Dataset* (2,200 rows)\n"
            "- **Test accuracy:** ~99%"
        )

# ---------------------------------------------------------------------------
# Input form — tabbed Soil / Climate, with a live soil-nutrient ribbon
# ---------------------------------------------------------------------------
left, right = st.columns([1.15, 0.85], gap="large")

with left:
    st.markdown('<div class="section-label">Step 1 — Field Readings</div>', unsafe_allow_html=True)

    tab_soil, tab_climate = st.tabs(["🪨  Soil Nutrients", "🌦️  Climate"])

    with tab_soil:
        N = st.slider("Nitrogen — N (kg/ha)", min_value=0, max_value=140, value=90, step=1)
        P = st.slider("Phosphorus — P (kg/ha)", min_value=0, max_value=145, value=42, step=1)
        K = st.slider("Potassium — K (kg/ha)", min_value=0, max_value=205, value=43, step=1)
        ph = st.slider("Soil pH", min_value=0.0, max_value=14.0, value=6.5, step=0.1)

    with tab_climate:
        temperature = st.slider("Temperature (°C)", min_value=0.0, max_value=50.0, value=20.9, step=0.1)
        humidity = st.slider("Humidity (%)", min_value=0.0, max_value=100.0, value=82.0, step=0.1)
        rainfall = st.slider("Rainfall (mm)", min_value=0.0, max_value=300.0, value=202.9, step=0.1)

    st.write("")
    predict_clicked = st.button("🌾  Recommend My Crop", type="primary", use_container_width=True)

with right:
    st.markdown('<div class="section-label">Live Soil Nutrient Balance</div>', unsafe_allow_html=True)

    # A live-updating "soil ribbon" — reacts instantly as the sliders move, before
    # the user even clicks Predict. Colored like soil horizon layers: N (topsoil,
    # dark humus), P (subsoil, warm clay), K (deeper mineral layer).
    total_npk = max(N + P + K, 1)
    fig_ribbon = go.Figure()
    fig_ribbon.add_trace(go.Bar(
        y=["Soil"], x=[N], name=f"Nitrogen (N): {N}",
        orientation="h", marker_color=FOREST,
        hovertemplate=f"Nitrogen: {N} kg/ha<extra></extra>",
    ))
    fig_ribbon.add_trace(go.Bar(
        y=["Soil"], x=[P], name=f"Phosphorus (P): {P}",
        orientation="h", marker_color=SOIL,
        hovertemplate=f"Phosphorus: {P} kg/ha<extra></extra>",
    ))
    fig_ribbon.add_trace(go.Bar(
        y=["Soil"], x=[K], name=f"Potassium (K): {K}",
        orientation="h", marker_color=GOLD,
        hovertemplate=f"Potassium: {K} kg/ha<extra></extra>",
    ))
    fig_ribbon.update_layout(
        barmode="stack",
        height=170,
        margin=dict(l=0, r=0, t=10, b=50),
        showlegend=True,
        legend=dict(
            orientation="h", yanchor="top", y=-0.15, xanchor="left", x=0,
            font=dict(size=11, color=INK),
        ),
        xaxis=dict(visible=False),
        yaxis=dict(visible=False),
        plot_bgcolor="rgba(0,0,0,0)",
        paper_bgcolor="rgba(0,0,0,0)",
        font=dict(family="Inter", color=INK),
    )
    st.plotly_chart(fig_ribbon, use_container_width=True, config={"displayModeBar": False})

    st.markdown(f"""
    <div class="ledger-card" style="margin-top:-0.5rem;">
        <div style="font-family:'IBM Plex Mono',monospace; font-size:0.82rem; color:{MUTED};">
            🌡️ {temperature:.1f}°C &nbsp;·&nbsp; 💧 {humidity:.0f}% humidity<br>
            🧪 pH {ph:.1f} &nbsp;·&nbsp; 🌧️ {rainfall:.0f}mm rainfall
        </div>
    </div>
    """, unsafe_allow_html=True)

# ---------------------------------------------------------------------------
# Prediction
# ---------------------------------------------------------------------------
if predict_clicked:
    payload = {
        "N": N, "P": P, "K": K,
        "temperature": temperature, "humidity": humidity,
        "ph": ph, "rainfall": rainfall,
    }

    try:
        with st.spinner("Reading the field conditions..."):
            response = requests.post(f"{API_URL}/predict", json=payload, timeout=10)
        response.raise_for_status()
        result = response.json()

        crop_raw = result["recommended_crop"]
        crop_name = crop_raw.capitalize()
        emoji = CROP_EMOJI.get(crop_raw.lower(), "🌱")
        confidence_pct = result["confidence"] * 100

        st.markdown('<div class="section-label">Step 2 — Field Report</div>', unsafe_allow_html=True)

        st.markdown(f"""
        <div class="result-card">
            <div class="eyebrow">Recommended Crop</div>
            <div class="crop-name">{emoji}&nbsp; {crop_name}</div>
            <div style="font-size:0.9rem; margin-bottom:0.4rem; color:#E4EDE7;">
                Model confidence: <strong>{confidence_pct:.1f}%</strong>
            </div>
            <div class="confidence-track">
                <div class="confidence-fill" style="width:{confidence_pct}%;"></div>
            </div>
        </div>
        """, unsafe_allow_html=True)

        # Top-3 alternatives as an interactive horizontal bar chart
        top3 = result["top_3_predictions"]
        crops_lbl = [f'{CROP_EMOJI.get(c["crop"].lower(), "🌱")} {c["crop"].capitalize()}' for c in top3][::-1]
        probs = [c["probability"] * 100 for c in top3][::-1]
        bar_colors = [LEAF, SOIL, GOLD][::-1]

        fig_top3 = go.Figure(go.Bar(
            x=probs, y=crops_lbl, orientation="h",
            marker_color=bar_colors,
            text=[f"{p:.1f}%" for p in probs],
            textposition="outside",
            hovertemplate="%{y}: %{x:.1f}%<extra></extra>",
        ))
        fig_top3.update_layout(
            title=dict(text="Top 3 Candidates", font=dict(family="Inter", size=14, color=INK)),
            height=220,
            margin=dict(l=0, r=30, t=40, b=10),
            xaxis=dict(visible=False, range=[0, max(probs) * 1.25]),
            yaxis=dict(tickfont=dict(size=13)),
            plot_bgcolor="rgba(0,0,0,0)",
            paper_bgcolor="rgba(0,0,0,0)",
            font=dict(family="Inter", color=INK),
        )
        st.plotly_chart(fig_top3, use_container_width=True, config={"displayModeBar": False})

    except requests.exceptions.ConnectionError:
        st.error(
            "Couldn't connect to the API. Make sure the FastAPI backend is running "
            f"at `{API_URL}` (e.g. `uvicorn main:app --reload` from the `api/` folder)."
        )
    except requests.exceptions.HTTPError as exc:
        st.error(f"API returned an error: {exc}")
    except Exception as exc:
        st.error(f"Something went wrong: {exc}")

st.divider()
st.caption(
    "Model trained on the Kaggle Crop Recommendation Dataset (N, P, K, temperature, "
    "humidity, pH, rainfall → 22 crop classes) using Random Forest / XGBoost."
)