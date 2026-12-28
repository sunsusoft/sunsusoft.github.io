// litehtml -> JavaScript bridge.
// litehtml parses, cascades and lays out; every draw callback is forwarded to JS
// as one entry of a display list, so the page can treat each word and box as an object.
#include <emscripten.h>
#include <litehtml.h>
#include <map>
#include <string>

using namespace litehtml;

EM_JS(int, js_font, (const char* family, float size, int weight, int italic, float* out), {
	const m = Module.host.font(UTF8ToString(family), size, weight, !!italic);
	HEAPF32[(out >> 2)] = m.ascent;
	HEAPF32[(out >> 2) + 1] = m.descent;
	HEAPF32[(out >> 2) + 2] = m.xHeight;
	HEAPF32[(out >> 2) + 3] = m.ch;
	return m.id;
});
EM_JS(float, js_width, (const char* text, int font), { return Module.host.width(UTF8ToString(text), font); });
EM_JS(void, js_text, (const char* text, int font, int rgba, float x, float y, float w, float h, int deco), {
	Module.host.text(UTF8ToString(text), font, rgba >>> 0, x, y, w, h, deco);
});
EM_JS(void, js_box, (int rgba, float x, float y, float w, float h, float r, int root), {
	Module.host.box(rgba >>> 0, x, y, w, h, r, !!root);
});
EM_JS(void, js_border, (int side, int rgba, float x, float y, float w, float h, float bw, float r), {
	Module.host.border(side, rgba >>> 0, x, y, w, h, bw, r);
});
EM_JS(int, js_image, (const char* src, float* out), {
	const m = Module.host.image(UTF8ToString(src));
	if (!m) return 0;
	HEAPF32[(out >> 2)] = m.w;
	HEAPF32[(out >> 2) + 1] = m.h;
	return m.id;
});
EM_JS(void, js_picture, (int id, float x, float y, float w, float h, float r), { Module.host.picture(id, x, y, w, h, r); });
EM_JS(void, js_link, (const char* url), { Module.host.link(UTF8ToString(url)); });
EM_JS(void, js_cursor, (const char* c), { Module.host.cursor(UTF8ToString(c)); });

static int pack(const web_color& c)
{
	return (int) (((unsigned) c.red << 24) | (c.green << 16) | (c.blue << 8) | c.alpha);
}

struct container : document_container
{
	float              vw = 800, vh = 600;
	std::map<int, int> deco;

	uint_ptr create_font(const font_description& d, const document*, font_metrics* fm) override
	{
		float m[4];
		int   id = js_font(d.family.c_str(), d.size.value(), d.weight, d.style == font_style_italic, m);
		if(fm)
		{
			fm->font_size   = d.size;
			fm->ascent      = m[0];
			fm->descent     = m[1];
			fm->height      = m[0] + m[1];
			fm->x_height    = m[2];
			fm->ch_width    = m[3];
			fm->draw_spaces = false;
			fm->sub_shift   = d.size.value() / 5;
			fm->super_shift = d.size.value() / 3;
		}
		// the decoration travels in the high bits of the font handle
		return (uint_ptr) (id | (d.decoration_line << 24));
	}
	void    delete_font(uint_ptr) override {}
	pixel_t text_width(const char* t, uint_ptr f) override { return js_width(t, (int) f & 0xffffff); }
	void    draw_text(uint_ptr, const char* t, const draw_text_opt& o) override
	{
		js_text(t, (int) o.font & 0xffffff, pack(o.color), o.pos.x, o.pos.y, o.pos.width, o.pos.height, (int) o.font >> 24);
	}
	pixel_t     pt_to_px(float pt) const override { return pt * 96.f / 72.f; }
	pixel_t     get_default_font_size() const override { return 16.f; }
	const char* get_default_font_name() const override { return "Pretendard"; }

	void draw_list_marker(uint_ptr, const list_marker& m, const clipping*) override
	{
		js_box(pack(m.color), m.pos.x, m.pos.y, m.pos.width, m.pos.height, m.pos.width.value() / 2, 0);
	}
	// JS knows the natural size of every picture up front, so layout never waits for a download
	std::map<uint_ptr, size> pictures;
	uint_ptr load_image(const std::string& src, const std::string&, bool) override
	{
		float m[2];
		int   id = js_image(src.c_str(), m);
		if(id) pictures[id] = size(m[0], m[1]);
		return id;
	}
	void get_image_size(uint_ptr id, size& s) override { s = pictures[id]; }
	void draw_image(uint_ptr, const background_layer& l, uint_ptr id, const clipping*) override
	{
		js_picture((int) id, l.origin_box.x, l.origin_box.y, l.origin_box.width, l.origin_box.height, l.border_radius.top_left_x);
	}
	void     draw_solid_fill(uint_ptr, const background_layer& l, const web_color& c, const clipping*) override
	{
		if(!c.alpha) return;
		js_box(pack(c), l.border_box.x, l.border_box.y, l.border_box.width, l.border_box.height, l.border_radius.top_left_x,
			   l.is_root);
	}
	template <class G> void first_stop(const background_layer& l, const G& g)
	{
		if(!g.color_points.empty()) draw_solid_fill(0, l, g.color_points[0].color, nullptr);
	}
	void draw_linear_gradient(uint_ptr, const background_layer& l, const background_layer::linear_gradient& g,
							  const clipping*) override
	{
		first_stop(l, g);
	}
	void draw_radial_gradient(uint_ptr, const background_layer& l, const background_layer::radial_gradient& g,
							  const clipping*) override
	{
		first_stop(l, g);
	}
	void draw_conic_gradient(uint_ptr, const background_layer& l, const background_layer::conic_gradient& g,
							 const clipping*) override
	{
		first_stop(l, g);
	}
	void draw_borders(uint_ptr, const borders& b, const position& p, bool, const clipping*) override
	{
		const border* s[4] = {&b.top, &b.right, &b.bottom, &b.left};
		bool          same = true;
		for(int i = 1; i < 4; i++)
			same &= s[i]->width.value() == s[0]->width.value() && pack(s[i]->color) == pack(s[0]->color);
		for(int i = 0; i < (same ? 1 : 4); i++)
			if(s[i]->width.value() > 0 && s[i]->style > border_style_hidden && s[i]->color.alpha)
				js_border(same ? 4 : i, pack(s[i]->color), p.x, p.y, p.width, p.height, s[i]->width, b.radius.top_left_x);
	}
	void draw_combobox_marker(uint_ptr, const position&, const web_color&, const clipping*) override {}
	void draw_checkbox(uint_ptr, const position&, bool, bool, const clipping*) override {}
	void draw_radio(uint_ptr, const position&, bool, bool, const clipping*) override {}

	void set_caption(const char*) override {}
	void set_base_url(const char*) override {}
	void link(const std::shared_ptr<document>&, const element::ptr&) override {}
	void on_anchor_click(const char* url, const element::ptr&) override { js_link(url); }
	void on_mouse_event(const element::ptr&, mouse_event) override {}
	void set_cursor(const char* c) override { js_cursor(c); }
	void transform_text(std::string&, text_transform) override {}
	void import_css(std::string&, const std::string&, std::string&) override {}
	void get_viewport(position& v) const override { v = position(0.f, 0.f, vw, vh); }
	element::ptr create_element(const char*, const string_map&, const std::shared_ptr<document>&) override { return nullptr; }
	void         get_media_features(media_features& m) const override
	{
		m.type         = media_type_screen;
		m.width        = vw;
		m.height       = vh;
		m.device_width = vw;
		m.device_height = vh;
		m.color        = 8;
		m.monochrome   = 0;
		m.color_index  = 256;
		m.resolution   = 96;
	}
	void get_language(std::string& l, std::string& c) const override
	{
		l = "ko";
		c = "";
	}

	// Korean breaks between eojeols, so split on spaces only and keep each eojeol whole.
	void split_text(const char* text, const std::function<void(const char*)>& on_word,
					const std::function<void(const char*)>& on_space) override
	{
		std::string w;
		for(const char* p = text; *p; p++)
		{
			if((unsigned char) *p <= ' ')
			{
				if(!w.empty()) on_word(w.c_str());
				w.clear();
				char s[2] = {*p, 0};
				on_space(s);
			} else
				w += *p;
		}
		if(!w.empty()) on_word(w.c_str());
	}
};

struct page
{
	container     c;
	document::ptr doc;
};

static const std::function<void(const position&)> none = [](const position&) {};

extern "C"
{
	EMSCRIPTEN_KEEPALIVE page* lh_open(const char* html, float vw, float vh)
	{
		auto* p = new page;
		p->c.vw = vw;
		p->c.vh = vh;
		p->doc  = document::createFromString(estring(html, encoding::utf_8), &p->c);
		return p;
	}
	EMSCRIPTEN_KEEPALIVE float lh_layout(page* p, float w)
	{
		p->c.vw = w;
		p->doc->media_changed();
		p->doc->render(w);
		return p->doc->height();
	}
	EMSCRIPTEN_KEEPALIVE void lh_draw(page* p) { p->doc->draw(0, 0.f, 0.f, nullptr); }
	EMSCRIPTEN_KEEPALIVE int  lh_over(page* p, float x, float y) { return p->doc->on_mouse_over(x, y, x, y, none); }
	EMSCRIPTEN_KEEPALIVE int  lh_leave(page* p) { return p->doc->on_mouse_leave(none); }
	EMSCRIPTEN_KEEPALIVE void lh_click(page* p, float x, float y)
	{
		p->doc->on_lbutton_down(x, y, x, y, none);
		p->doc->on_lbutton_up(x, y, x, y, none);
	}
	EMSCRIPTEN_KEEPALIVE void lh_close(page* p) { delete p; }
}
