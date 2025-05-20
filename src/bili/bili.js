import {r as o, i as V, w as I, o as$, a as d, c as O, b as l, d as p, u as m, e as v, t as h, f as y, g as i, h as C, F as S, j as E, n as A, k as R, p as D, l as F, m as T, q as j, _ as z} from "./index.js";
import {N as L, _ as q, a as J, H as K} from "./PageView.js";
import {u as M, o as W, a as X, c as G, b as Q} from "./vue-router.js";
import {_ as B} from "./alert.js";
import {_ as Y} from "./plus.js";
import {_ as Z} from "./Icon.js";
import {_ as ee} from "./PageAlert.js";
import {U as te} from "./UiButton.js";
/* empty css                                                    */
import {_ as ae, a as oe, b as se} from "./DownloadList.js";
import {_ as re} from "./ClipboardCheck.js";
import "./UiButton.vue_vue_type_style_index_0_scoped_e5ddec88_lang.js";
const H = s=>(D("data-v-e730cc64"),
s = s(),
F(),
s)
  , le = {
    style: {
        "aspect-ratio": "16/9",
        "background-color": "#000",
        position: "sticky",
        top: "0",
        "z-index": "1"
    }
}
  , ie = ["src", "controls"]
  , ne = {
    style: {
        padding: "1rem",
        "border-top": "1px solid rgba(100,100,100,0.2)"
    }
}
  , ce = H(()=>i("div", {
    style: {
        display: "flex",
        "align-items": "center"
    }
}, [i("div", {
    style: {
        color: "#CCC"
    }
}, "分集选择"), i("div", {
    style: {
        "margin-left": "auto",
        opacity: "0.5"
    }
}, " 点击下面的列表选择分集 ")], -1))
  , ue = {
    class: "resolve-page-list",
    style: {
        "margin-top": "1rem"
    }
}
  , de = ["onClick"]
  , pe = {
    key: 0,
    style: {
        position: "sticky",
        bottom: "1rem",
        "background-color": "#424242",
        margin: "1rem",
        padding: "0.5rem",
        "border-radius": "0.5rem",
        display: "flex",
        "align-items": "center"
    }
}
  , me = H(()=>i("div", {
    style: {
        flex: "auto"
    }
}, " 你现在可以下载当前的视频 ", -1))
  , _e = {
    style: {
        display: "flex",
        gap: "5px"
    }
}
  , fe = {
    __name: "resolve",
    setup(s) {
        const a = o(!0)
          , n = o({})
          , _ = M()
          , f = o(_.params.url)
          , c = o(0)
          , e = o(!1)
          , t = o({})
          , g = o(!1)
          , w = V("historyHandle");
        function b(r=!0) {
            a.value = r,
            g.value = !0,
            e.value = !1,
            fetch(R.webApiPath + "/bilibili", {
                method: "post",
                body: JSON.stringify({
                    url: f.value,
                    key: R.appPostKey,
                    index: c.value,
                    manual: e.value ? 1 : 0,
                    freecode: "sdfw52fdgfdg"
                })
            }).then(u=>u.json()).then(u=>{
                n.value = u,
                u.status == 1 && (t.value = u.data,
                w.value && w.value.add({
                    url: t.value.source,
                    pic: t.value.pic,
                    title: t.value.title
                }))
            }
            ).catch(()=>{
                n.value = {
                    status: 0,
                    info: "网络中断或服务器无法连接"
                }
            }
            ).finally(()=>{
                a.value = !1,
                g.value = !1
            }
            )
        }
        function P(r) {
            e.value = !0,
            c.value = r
        }
        W(r=>{
            f.value = r.params.url,
            b()
        }
        ),
        I(c, ()=>{
            b(!1)
        }
        ),
        $(()=>{
            b()
        }
        );
        const N = o(!1);
        function U() {
            let r = +new Date + ".mp4";
            N.value = !0,
            Y.downFile(t.value.url, r),
            B({
                text: "开始下载:" + r,
                icon: "success",
                mode: "mini",
                autoClose: !0,
                showClose: !0
            })
        }
        return (r,u)=>(d(),
        O(m(J), {
            error: n.value.status !== void 0 && n.value.status !== 1,
            loading: a.value,
            width: "800px",
            style: {
                "background-color": "rgba(50,50,50,1)",
                color: "#999"
            }
        }, {
            nav: l(()=>[p(m(L), {
                style: {
                    display: "flex",
                    "align-items": "center"
                }
            }, {
                extend: l(()=>[p(ae)]),
                default: l(()=>[v(h(t.value.title) + " ", 1)]),
                _: 1
            })]),
            error: l(()=>[p(m(ee), {
                title: "ERROR"
            }, {
                default: l(()=>[v(h(n.value.info), 1)]),
                _: 1
            })]),
            footer: l(()=>[g.value ? C("", !0) : (d(),
            y("div", pe, [me, i("div", _e, [p(m(te), {
                onClick: U
            }, {
                default: l(()=>[v("下载")]),
                _: 1
            })])]))]),
            default: l(()=>[i("div", le, [t.value.url ? (d(),
            y("video", {
                key: 0,
                "x5-video-player-type": "h5-page",
                src: t.value.url,
                controls: t.value.url,
                autoplay: "",
                style: {
                    display: "block",
                    width: "100%",
                    height: "100%",
                    background: "#000",
                    "border-radius": "inherit"
                }
            }, null, 8, ie)) : C("", !0)]), p(m(q), {
                style: {
                    padding: "1rem",
                    "white-space": "pre-wrap",
                    "word-break": "break-all"
                }
            }, {
                default: l(()=>[v(h(t.value.desc), 1)]),
                _: 1
            }), i("div", ne, [ce, i("ul", ue, [(d(!0),
            y(S, null, E(t.value.pages, (k,x)=>(d(),
            y("li", {
                key: k,
                onClick: ge=>P(x),
                class: A({
                    active: c.value == x
                })
            }, h(k.part), 11, de))), 128))])])]),
            _: 1
        }, 8, ["error", "loading"]))
    }
}
  , ve = Z(fe, [["__scopeId", "data-v-e730cc64"]])
  , he = j({
    loader: ()=>z(()=>import("./ResolveHistory.js"), ["./ResolveHistory.js", "./index.js", "./index.css", "./plus.js", "./ResolveHistory.css"], import.meta.url),
    delay: 500
})
  , Ve = {
    components: {
        ResolveHistory: he,
        ClipboardCheck: re,
        BufferVideo: oe
    },
    setup() {
        let s = o("例如：/https://www.bilibili.com/video/BV1jX4y1a7C9");
        const a = X();
        function n(e) {
            return e.indexOf("https://b23.tv/") > -1 || e.indexOf("https://www.bilibili.com/") > -1
        }
        function _() {
            if (!s.value) {
                B({
                    text: "请先输入分享地址再操作~",
                    icon: "success",
                    mode: "mini",
                    autoClose: !0,
                    placement: "top"
                });
                return
            }
            const e = `/resolve/${encodeURIComponent(s.value)}`;
            a.currentRoute.value.name == "resolve" ? a.replace(e) : a.push(e)
        }
        function f(e) {
            s.value = e.url,
            _()
        }
        const c = o();
        return T("historyHandle", c),
        $(()=>{
            const e = a.options.history.location;
            e !== "/" && (a.push("/"),
            setTimeout(()=>{
                a.push(e)
            }
            ))
        }
        ),
        {
            checkUrl: n,
            url: s,
            start: _,
            historyOpen: f,
            historyHandle: c
        }
    }
}
  , ye = [{
    path: "/",
    component: K,
    name: "home",
    meta: {
        transition: "page-transition"
    }
}, {
    path: "/resolve/:url",
    name: "resolve",
    component: ve,
    meta: {
        transition: "page-transition"
    }
}, {
    path: "/download",
    name: "download",
    component: se,
    meta: {
        transition: "page-transition"
    }
}]
  , Ie = G({
    history: Q(),
    routes: ye
});
export {Ve as app, Ie as router};
