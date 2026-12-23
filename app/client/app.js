// Rushly : application (Preact + htm intégrés).
// Fichier reconstruit depuis la version compilée : les noms courts viennent de la minification.
import { Login, SignUp, Join, StartCard, PhoneInput, defaultCountry, fullPhone, phoneOk, emailOk, cleanEmail } from "./signup.js";
import {
  HoursPage, MyHoursPage, LeavesPage, LeaderboardPage, HomeExtras, PaceBanner, paceBlocked, durationHint, MIN_OPTIONS, minLabel,
  pointsToast, OtBadge,
} from "./features.js";
function Gt(t, e) {
  for (var n in e) t[n] = e[n];
  return t;
}
function Jc(t) {
  var e = t.parentNode;
  e && e.removeChild(t);
}
function qc(t, e, n) {
  var i,
    s,
    r,
    o = {};
  for (r in e) r == "key" ? (i = e[r]) : r == "ref" ? (s = e[r]) : (o[r] = e[r]);
  if (
    (arguments.length > 2 && (o.children = arguments.length > 3 ? Rr.call(arguments, 2) : n),
    typeof t == "function" && t.defaultProps != null)
  )
    for (r in t.defaultProps) o[r] === void 0 && (o[r] = t.defaultProps[r]);
  return vr(t, o, i, s, null);
}
function vr(t, e, n, i, s) {
  var r = {
    type: t,
    props: e,
    key: n,
    ref: i,
    __k: null,
    __: null,
    __b: 0,
    __e: null,
    __d: void 0,
    __c: null,
    __h: null,
    constructor: void 0,
    __v: s ?? ++Xc,
  };
  return (K.vnode != null && K.vnode(r), r);
}
function Lr(t) {
  return t.children;
}
function Ir(t, e) {
  ((this.props = t), (this.context = e));
}
function Qn(t, e) {
  if (e == null) return t.__ ? Qn(t.__, t.__.__k.indexOf(t) + 1) : null;
  for (var n; e < t.__k.length; e++) if ((n = t.__k[e]) != null && n.__e != null) return n.__e;
  return typeof t.type == "function" ? Qn(t) : null;
}
function Zc(t) {
  var e, n;
  if ((t = t.__) != null && t.__c != null) {
    for (t.__e = t.__c.base = null, e = 0; e < t.__k.length; e++)
      if ((n = t.__k[e]) != null && n.__e != null) {
        t.__e = t.__c.base = n.__e;
        break;
      }
    return Zc(t);
  }
}
function Mc(t) {
  ((!t.__d && (t.__d = !0) && Ii.push(t) && !$r.__r++) || kc !== K.debounceRendering) &&
    ((kc = K.debounceRendering) || Kc)($r);
}
function $r() {
  for (var t; ($r.__r = Ii.length);)
    ((t = Ii.sort(function (e, n) {
      return e.__v.__b - n.__v.__b;
    })),
      (Ii = []),
      t.some(function (e) {
        var n, i, s, r, o, c;
        e.__d &&
          ((o = (r = (n = e).__v).__e),
          (c = n.__P) &&
            ((i = []),
            ((s = Gt({}, r)).__v = r.__v + 1),
            mo(
              c,
              r,
              s,
              n.__n,
              c.ownerSVGElement !== void 0,
              r.__h != null ? [o] : null,
              i,
              o ?? Qn(r),
              r.__h,
            ),
            id(i, r),
            r.__e != o && Zc(r)));
      }));
}
function ed(t, e, n, i, s, r, o, c, l, p) {
  var u,
    f,
    T,
    h,
    b,
    g,
    $,
    y = (i && i.__k) || zc,
    G = y.length;
  for (n.__k = [], u = 0; u < e.length; u++)
    if (
      (h = n.__k[u] =
        (h = e[u]) == null || typeof h == "boolean"
          ? null
          : typeof h == "string" || typeof h == "number" || typeof h == "bigint"
            ? vr(null, h, null, null, h)
            : Array.isArray(h)
              ? vr(
                  Lr,
                  {
                    children: h,
                  },
                  null,
                  null,
                  null,
                )
              : h.__b > 0
                ? vr(h.type, h.props, h.key, null, h.__v)
                : h) != null
    ) {
      if (
        ((h.__ = n), (h.__b = n.__b + 1), (T = y[u]) === null || (T && h.key == T.key && h.type === T.type))
      )
        y[u] = void 0;
      else
        for (f = 0; f < G; f++) {
          if ((T = y[f]) && h.key == T.key && h.type === T.type) {
            y[f] = void 0;
            break;
          }
          T = null;
        }
      (mo(t, h, (T = T || yr), s, r, o, c, l, p),
        (b = h.__e),
        (f = h.ref) &&
          T.ref != f &&
          ($ || ($ = []), T.ref && $.push(T.ref, null, h), $.push(f, h.__c || b, h)),
        b != null
          ? (g == null && (g = b),
            typeof h.type == "function" && h.__k != null && h.__k === T.__k
              ? (h.__d = l = td(h, l, t))
              : (l = nd(t, h, T, y, b, l)),
            p || n.type !== "option" ? typeof n.type == "function" && (n.__d = l) : (t.value = ""))
          : l && T.__e == l && l.parentNode != t && (l = Qn(T)));
    }
  for (n.__e = g, u = G; u--;)
    y[u] != null &&
      (typeof n.type == "function" && y[u].__e != null && y[u].__e == n.__d && (n.__d = Qn(i, u + 1)),
      sd(y[u], y[u]));
  if ($) for (u = 0; u < $.length; u++) rd($[u], $[++u], $[++u]);
}
function td(t, e, n) {
  var i, s;
  for (i = 0; i < t.__k.length; i++)
    (s = t.__k[i]) &&
      ((s.__ = t), (e = typeof s.type == "function" ? td(s, e, n) : nd(n, s, s, t.__k, s.__e, e)));
  return e;
}
function nd(t, e, n, i, s, r) {
  var o, c, l;
  if (e.__d !== void 0) ((o = e.__d), (e.__d = void 0));
  else if (n == null || s != r || s.parentNode == null)
    e: if (r == null || r.parentNode !== t) (t.appendChild(s), (o = null));
    else {
      for (c = r, l = 0; (c = c.nextSibling) && l < i.length; l += 2) if (c == s) break e;
      (t.insertBefore(s, r), (o = r));
    }
  return o !== void 0 ? o : s.nextSibling;
}
function Pc(t, e, n) {
  e[0] === "-"
    ? t.setProperty(e, n)
    : (t[e] = n == null ? "" : typeof n != "number" || ff.test(e) ? n : n + "px");
}
function gr(t, e, n, i, s) {
  var r;
  e: if (e === "style") {
    if (typeof n == "string") t.style.cssText = n;
    else {
      if ((typeof i == "string" && (t.style.cssText = i = ""), i))
        for (e in i) (n && e in n) || Pc(t.style, e, "");
      if (n) for (e in n) (i && n[e] === i[e]) || Pc(t.style, e, n[e]);
    }
  } else if (e[0] === "o" && e[1] === "n")
    ((r = e !== (e = e.replace(/Capture$/, ""))),
      (e = e.toLowerCase() in t ? e.toLowerCase().slice(2) : e.slice(2)),
      t.l || (t.l = {}),
      (t.l[e + r] = n),
      n ? i || t.addEventListener(e, r ? Uc : Fc, r) : t.removeEventListener(e, r ? Uc : Fc, r));
  else if (e !== "dangerouslySetInnerHTML") {
    if (s) e = e.replace(/xlink[H:h]/, "h").replace(/sName$/, "s");
    else if (e !== "href" && e !== "list" && e !== "form" && e !== "tabIndex" && e !== "download" && e in t)
      try {
        t[e] = n ?? "";
        break e;
      } catch {}
    typeof n == "function" ||
      (n != null && (n !== !1 || (e[0] === "a" && e[1] === "r"))
        ? t.setAttribute(e, n)
        : t.removeAttribute(e));
  }
}
function Fc(t) {
  this.l[t.type + !1](K.event ? K.event(t) : t);
}
function Uc(t) {
  this.l[t.type + !0](K.event ? K.event(t) : t);
}
function mo(t, e, n, i, s, r, o, c, l) {
  var p,
    u,
    f,
    T,
    h,
    b,
    g,
    $,
    y,
    G,
    ce,
    A = e.type;
  if (e.constructor !== void 0) return null;
  (n.__h != null && ((l = n.__h), (c = e.__e = n.__e), (e.__h = null), (r = [c])), (p = K.__b) && p(e));
  try {
    e: if (typeof A == "function") {
      if (
        (($ = e.props),
        (y = (p = A.contextType) && i[p.__c]),
        (G = p ? (y ? y.props.value : p.__) : i),
        n.__c
          ? (g = (u = e.__c = n.__c).__ = u.__E)
          : ("prototype" in A && A.prototype.render
              ? (e.__c = u = new A($, G))
              : ((e.__c = u = new Ir($, G)), (u.constructor = A), (u.render = _f)),
            y && y.sub(u),
            (u.props = $),
            u.state || (u.state = {}),
            (u.context = G),
            (u.__n = i),
            (f = u.__d = !0),
            (u.__h = [])),
        u.__s == null && (u.__s = u.state),
        A.getDerivedStateFromProps != null &&
          (u.__s == u.state && (u.__s = Gt({}, u.__s)), Gt(u.__s, A.getDerivedStateFromProps($, u.__s))),
        (T = u.props),
        (h = u.state),
        f)
      )
        (A.getDerivedStateFromProps == null && u.componentWillMount != null && u.componentWillMount(),
          u.componentDidMount != null && u.__h.push(u.componentDidMount));
      else {
        if (
          (A.getDerivedStateFromProps == null &&
            $ !== T &&
            u.componentWillReceiveProps != null &&
            u.componentWillReceiveProps($, G),
          (!u.__e && u.shouldComponentUpdate != null && u.shouldComponentUpdate($, u.__s, G) === !1) ||
            e.__v === n.__v)
        ) {
          ((u.props = $),
            (u.state = u.__s),
            e.__v !== n.__v && (u.__d = !1),
            (u.__v = e),
            (e.__e = n.__e),
            (e.__k = n.__k),
            e.__k.forEach(function (ne) {
              ne && (ne.__ = e);
            }),
            u.__h.length && o.push(u));
          break e;
        }
        (u.componentWillUpdate != null && u.componentWillUpdate($, u.__s, G),
          u.componentDidUpdate != null &&
            u.__h.push(function () {
              u.componentDidUpdate(T, h, b);
            }));
      }
      ((u.context = G),
        (u.props = $),
        (u.state = u.__s),
        (p = K.__r) && p(e),
        (u.__d = !1),
        (u.__v = e),
        (u.__P = t),
        (p = u.render(u.props, u.state, u.context)),
        (u.state = u.__s),
        u.getChildContext != null && (i = Gt(Gt({}, i), u.getChildContext())),
        f || u.getSnapshotBeforeUpdate == null || (b = u.getSnapshotBeforeUpdate(T, h)),
        (ce = p != null && p.type === Lr && p.key == null ? p.props.children : p),
        ed(t, Array.isArray(ce) ? ce : [ce], e, n, i, s, r, o, c, l),
        (u.base = e.__e),
        (e.__h = null),
        u.__h.length && o.push(u),
        g && (u.__E = u.__ = null),
        (u.__e = !1));
    } else
      r == null && e.__v === n.__v
        ? ((e.__k = n.__k), (e.__e = n.__e))
        : (e.__e = mf(n.__e, e, n, i, s, r, o, l));
    (p = K.diffed) && p(e);
  } catch (ne) {
    ((e.__v = null),
      (l || r != null) && ((e.__e = c), (e.__h = !!l), (r[r.indexOf(c)] = null)),
      K.__e(ne, e, n));
  }
}
function id(t, e) {
  (K.__c && K.__c(e, t),
    t.some(function (n) {
      try {
        ((t = n.__h),
          (n.__h = []),
          t.some(function (i) {
            i.call(n);
          }));
      } catch (i) {
        K.__e(i, n.__v);
      }
    }));
}
function mf(t, e, n, i, s, r, o, c) {
  var l,
    p,
    u,
    f = n.props,
    T = e.props,
    h = e.type,
    b = 0;
  if ((h === "svg" && (s = !0), r != null)) {
    for (; b < r.length; b++)
      if ((l = r[b]) && (l === t || (h ? l.localName == h : l.nodeType == 3))) {
        ((t = l), (r[b] = null));
        break;
      }
  }
  if (t == null) {
    if (h === null) return document.createTextNode(T);
    ((t = s
      ? document.createElementNS("http://www.w3.org/2000/svg", h)
      : document.createElement(h, T.is && T)),
      (r = null),
      (c = !1));
  }
  if (h === null) f === T || (c && t.data === T) || (t.data = T);
  else {
    if (
      ((r = r && Rr.call(t.childNodes)),
      (p = (f = n.props || yr).dangerouslySetInnerHTML),
      (u = T.dangerouslySetInnerHTML),
      !c)
    ) {
      if (r != null)
        for (f = {}, b = 0; b < t.attributes.length; b++) f[t.attributes[b].name] = t.attributes[b].value;
      (u || p) &&
        ((u && ((p && u.__html == p.__html) || u.__html === t.innerHTML)) ||
          (t.innerHTML = (u && u.__html) || ""));
    }
    if (
      ((function (g, $, y, G, ce) {
        var A;
        for (A in y) A === "children" || A === "key" || A in $ || gr(g, A, null, y[A], G);
        for (A in $)
          (ce && typeof $[A] != "function") ||
            A === "children" ||
            A === "key" ||
            A === "value" ||
            A === "checked" ||
            y[A] === $[A] ||
            gr(g, A, $[A], y[A], G);
      })(t, T, f, s, c),
      u)
    )
      e.__k = [];
    else if (
      ((b = e.props.children),
      ed(
        t,
        Array.isArray(b) ? b : [b],
        e,
        n,
        i,
        s && h !== "foreignObject",
        r,
        o,
        r ? r[0] : n.__k && Qn(n, 0),
        c,
      ),
      r != null)
    )
      for (b = r.length; b--;) r[b] != null && Jc(r[b]);
    c ||
      ("value" in T &&
        (b = T.value) !== void 0 &&
        (b !== t.value || (h === "progress" && !b)) &&
        gr(t, "value", b, f.value, !1),
      "checked" in T && (b = T.checked) !== void 0 && b !== t.checked && gr(t, "checked", b, f.checked, !1));
  }
  return t;
}
function rd(t, e, n) {
  try {
    typeof t == "function" ? t(e) : (t.current = e);
  } catch (i) {
    K.__e(i, n);
  }
}
function sd(t, e, n) {
  var i, s;
  if (
    (K.unmount && K.unmount(t),
    (i = t.ref) && ((i.current && i.current !== t.__e) || rd(i, null, e)),
    (i = t.__c) != null)
  ) {
    if (i.componentWillUnmount)
      try {
        i.componentWillUnmount();
      } catch (r) {
        K.__e(r, e);
      }
    i.base = i.__P = null;
  }
  if ((i = t.__k)) for (s = 0; s < i.length; s++) i[s] && sd(i[s], e, typeof t.type != "function");
  (n || t.__e == null || Jc(t.__e), (t.__e = t.__d = void 0));
}
function _f(t, e, n) {
  return this.constructor(t, n);
}
function _o(t, e, n) {
  var i, s, r;
  (K.__ && K.__(t, e),
    (s = (i = typeof n == "function") ? null : (n && n.__k) || e.__k),
    (r = []),
    mo(
      e,
      (t = ((!i && n) || e).__k = qc(Lr, null, [t])),
      s || yr,
      yr,
      e.ownerSVGElement !== void 0,
      !i && n ? [n] : s ? null : e.firstChild ? Rr.call(e.childNodes) : null,
      r,
      !i && n ? n : s ? s.__e : e.firstChild,
      i,
    ),
    id(r, t));
}
function ho(t, e) {
  (K.__h && K.__h(Ze, t, Si || e), (Si = 0));
  var n =
    Ze.__H ||
    (Ze.__H = {
      __: [],
      __h: [],
    });
  return (t >= n.__.length && n.__.push({}), n.__[t]);
}
function Q(t) {
  return ((Si = 1), hf(cd, t));
}
function hf(t, e, n) {
  var i = ho(Nr++, 2);
  return (
    (i.t = t),
    i.__c ||
      ((i.__ = [
        n ? n(e) : cd(void 0, e),
        function (s) {
          var r = i.t(i.__[0], s);
          i.__[0] !== r && ((i.__ = [r, i.__[1]]), i.__c.setState({}));
        },
      ]),
      (i.__c = Ze)),
    i.__
  );
}
function ge(t, e) {
  var n = ho(Nr++, 3);
  !K.__s && ld(n.__H, e) && ((n.__ = t), (n.__H = e), Ze.__H.__h.push(n));
}
function _n(t) {
  return (
    (Si = 5),
    od(function () {
      return {
        current: t,
      };
    }, [])
  );
}
function od(t, e) {
  var n = ho(Nr++, 7);
  return (ld(n.__H, e) && ((n.__ = t()), (n.__H = e), (n.__h = t)), n.__);
}
function ad(t, e) {
  return (
    (Si = 8),
    od(function () {
      return t;
    }, e)
  );
}
function Tf() {
  (Eo.forEach(function (t) {
    if (t.__P)
      try {
        (t.__H.__h.forEach(Sr), t.__H.__h.forEach(fo), (t.__H.__h = []));
      } catch (e) {
        ((t.__H.__h = []), K.__e(e, t.__v));
      }
  }),
    (Eo = []));
}
function Sr(t) {
  var e = Ze;
  (typeof t.__c == "function" && t.__c(), (Ze = e));
}
function fo(t) {
  var e = Ze;
  ((t.__c = t.__()), (Ze = e));
}
function ld(t, e) {
  return (
    !t ||
    t.length !== e.length ||
    e.some(function (n, i) {
      return n !== t[i];
    })
  );
}
function cd(t, e) {
  return typeof e == "function" ? e(t) : e;
}
var Rr, K, Xc, Ii, Kc, kc, Ef, yr, zc, ff, Nr, Ze, Bc, Si, Eo, Qc, Hc, Wc, Gc, jc, Yc, dd, Vc, _;
// ---- ud
((yr = {}), (zc = []), (ff = /acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i));
((Rr = zc.slice),
  (K = {
    __e: function (t, e) {
      for (var n, i, s; (e = e.__);)
        if ((n = e.__c) && !n.__)
          try {
            if (
              ((i = n.constructor) &&
                i.getDerivedStateFromError != null &&
                (n.setState(i.getDerivedStateFromError(t)), (s = n.__d)),
              n.componentDidCatch != null && (n.componentDidCatch(t), (s = n.__d)),
              s)
            )
              return (n.__E = n);
          } catch (r) {
            t = r;
          }
      throw t;
    },
  }),
  (Xc = 0),
  (Ir.prototype.setState = function (t, e) {
    var n;
    ((n = this.__s != null && this.__s !== this.state ? this.__s : (this.__s = Gt({}, this.state))),
      typeof t == "function" && (t = t(Gt({}, n), this.props)),
      t && Gt(n, t),
      t != null && this.__v && (e && this.__h.push(e), Mc(this)));
  }),
  (Ir.prototype.forceUpdate = function (t) {
    this.__v && ((this.__e = !0), t && this.__h.push(t), Mc(this));
  }),
  (Ir.prototype.render = Lr),
  (Ii = []),
  (Kc = typeof Promise == "function" ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout),
  ($r.__r = 0),
  (Ef = 0));
((Si = 0), (Eo = []), (Qc = K.__b), (Hc = K.__r), (Wc = K.diffed), (Gc = K.__c), (jc = K.unmount));
((K.__b = function (t) {
  ((Ze = null), Qc && Qc(t));
}),
  (K.__r = function (t) {
    (Hc && Hc(t), (Nr = 0));
    var e = (Ze = t.__c).__H;
    e && (e.__h.forEach(Sr), e.__h.forEach(fo), (e.__h = []));
  }),
  (K.diffed = function (t) {
    Wc && Wc(t);
    var e = t.__c;
    (e &&
      e.__H &&
      e.__H.__h.length &&
      ((Eo.push(e) !== 1 && Bc === K.requestAnimationFrame) ||
        (
          (Bc = K.requestAnimationFrame) ||
          function (n) {
            var i,
              s = function () {
                (clearTimeout(r), Yc && cancelAnimationFrame(i), setTimeout(n));
              },
              r = setTimeout(s, 100);
            Yc && (i = requestAnimationFrame(s));
          }
        )(Tf)),
      (Ze = void 0));
  }),
  (K.__c = function (t, e) {
    (e.some(function (n) {
      try {
        (n.__h.forEach(Sr),
          (n.__h = n.__h.filter(function (i) {
            return !i.__ || fo(i);
          })));
      } catch (i) {
        (e.some(function (s) {
          s.__h && (s.__h = []);
        }),
          (e = []),
          K.__e(i, n.__v));
      }
    }),
      Gc && Gc(t, e));
  }),
  (K.unmount = function (t) {
    jc && jc(t);
    var e = t.__c;
    if (e && e.__H)
      try {
        e.__H.__.forEach(Sr);
      } catch (n) {
        K.__e(n, e.__v);
      }
  }));
Yc = typeof requestAnimationFrame == "function";
((dd = function (t, e, n, i) {
  var s;
  e[0] = 0;
  for (var r = 1; r < e.length; r++) {
    var o = e[r++],
      c = e[r] ? ((e[0] |= o ? 1 : 2), n[e[r++]]) : e[++r];
    o === 3
      ? (i[0] = c)
      : o === 4
        ? (i[1] = Object.assign(i[1] || {}, c))
        : o === 5
          ? ((i[1] = i[1] || {})[e[++r]] = c)
          : o === 6
            ? (i[1][e[++r]] += c + "")
            : o
              ? ((s = t.apply(c, dd(t, c, n, ["", null]))),
                i.push(s),
                c[0] ? (e[0] |= 2) : ((e[r - 2] = 0), (e[r] = s)))
              : i.push(c);
  }
  return i;
}),
  (Vc = new Map()),
  (_ = function (t) {
    var e = Vc.get(this);
    return (
      e || ((e = new Map()), Vc.set(this, e)),
      (e = dd(
        this,
        e.get(t) ||
          (e.set(
            t,
            (e = (function (n) {
              for (
                var i,
                  s,
                  r = 1,
                  o = "",
                  c = "",
                  l = [0],
                  p = function (T) {
                    (r === 1 && (T || (o = o.replace(/^\s*\n\s*|\s*\n\s*$/g, "")))
                      ? l.push(0, T, o)
                      : r === 3 && (T || o)
                        ? (l.push(3, T, o), (r = 2))
                        : r === 2 && o === "..." && T
                          ? l.push(4, T, 0)
                          : r === 2 && o && !T
                            ? l.push(5, 0, !0, o)
                            : r >= 5 &&
                              ((o || (!T && r === 5)) && (l.push(r, 0, o, s), (r = 6)),
                              T && (l.push(r, T, 0, s), (r = 6))),
                      (o = ""));
                  },
                  u = 0;
                u < n.length;
                u++
              ) {
                u && (r === 1 && p(), p(u));
                for (var f = 0; f < n[u].length; f++)
                  ((i = n[u][f]),
                    r === 1
                      ? i === "<"
                        ? (p(), (l = [l]), (r = 3))
                        : (o += i)
                      : r === 4
                        ? o === "--" && i === ">"
                          ? ((r = 1), (o = ""))
                          : (o = i + o[0])
                        : c
                          ? i === c
                            ? (c = "")
                            : (o += i)
                          : i === '"' || i === "'"
                            ? (c = i)
                            : i === ">"
                              ? (p(), (r = 1))
                              : r &&
                                (i === "="
                                  ? ((r = 5), (s = o), (o = ""))
                                  : i === "/" && (r < 5 || n[u][f + 1] === ">")
                                    ? (p(), r === 3 && (l = l[0]), (r = l), (l = l[0]).push(2, 0, r), (r = 0))
                                    : i === " " ||
                                        i === "	" ||
                                        i ===
                                          `
` ||
                                        i === "\r"
                                      ? (p(), (r = 2))
                                      : (o += i)),
                    r === 3 && o === "!--" && ((r = 4), (l = l[0])));
              }
              return (p(), l);
            })(t)),
          ),
          e),
        arguments,
        [],
      )).length > 1
        ? e
        : e[0]
    );
  }.bind(qc)));
function _t(t) {
  (Object.assign(X, t), To.forEach((e) => e()));
}
function Ed() {
  let [, t] = Q(0);
  return (
    ge(() => {
      let e = () => t((n) => n + 1);
      return (To.add(e), () => To.delete(e));
    }, []),
    X
  );
}
async function Ce(t, { method: e = "GET", body: n } = {}) {
  let i = {
    "X-Rush": "1",
  };
  (n !== void 0 && (i["Content-Type"] = "application/json"),
    X.actor && X.actor.until > Date.now() && (i["X-Actor"] = X.actor.token),
    bo && (i["X-Demo-As"] = bo));
  let s = await fetch("/api" + t, {
      method: e,
      headers: i,
      body: n !== void 0 ? JSON.stringify(n) : void 0,
    }),
    r = await s.json().catch(() => ({}));
  if (!s.ok) {
    let o = new Error(r.error || "Erreur r\xE9seau, r\xE9essayez");
    throw ((o.status = s.status), (o.data = r), o);
  }
  return r;
}
function me(t, e = !1) {
  (go?.({
    msg: t,
    err: e,
  }),
    clearTimeout(me.t),
    (me.t = setTimeout(() => go?.(null), e ? 4500 : 2500)));
}
function hn() {
  let [t, e] = Q(null);
  return ((go = e), t && _`<div class="toast ${t.err ? "err" : ""}" role="status">${t.msg}</div>`);
}
// Adresses publiques sans « # » (Google, liens de la page de présentation) : /inscription/extra devient #/inscription/extra
if (/^\/(inscription|connexion|rejoindre)(\/|$)/.test(location.pathname) && !location.hash)
  history.replaceState(null, "", "/#" + location.pathname + location.search);
function fd() {
  let [t, e] = Q(location.hash.slice(1) || "/");
  return (
    ge(() => {
      let n = () => {
        (e(location.hash.slice(1) || "/"), window.scrollTo(0, 0));
      };
      return (addEventListener("hashchange", n), () => removeEventListener("hashchange", n));
    }, []),
    t
  );
}
function wr(t, e) {
  let n = t.split("/"),
    i = e.split("?")[0].split("/");
  if (n.length !== i.length) return null;
  let s = {};
  for (let r = 0; r < n.length; r++)
    if (n[r].startsWith(":")) s[n[r].slice(1)] = decodeURIComponent(i[r]);
    else if (n[r] !== i[r]) return null;
  return s;
}
function Z(t, { poll: e } = {}) {
  let [n, i] = Q({
      data: null,
      error: null,
      loading: !0,
    }),
    s = ad(
      () =>
        (t ? Ce(t) : Promise.resolve(null))
          .then((r) =>
            i({
              data: r,
              error: null,
              loading: !1,
            }),
          )
          .catch((r) =>
            i((o) => ({
              ...o,
              error: r,
              loading: !1,
            })),
          ),
      [t],
    );
  return (
    ge(() => {
      if ((s(), !e || bo)) return;
      let r = setInterval(() => {
        document.hidden || s();
      }, e);
      return () => clearInterval(r);
    }, [s]),
    {
      ...n,
      reload: s,
    }
  );
}
function te() {
  let [t, e] = Q(!1);
  return [
    t,
    async (i, s) => {
      if (!t) {
        e(!0);
        try {
          let r = await i();
          return (s && me(s), r ?? !0);
        } catch (r) {
          me(r.message, !0);
          return;
        } finally {
          e(!1);
        }
      }
    },
  ];
}
function bf(t, e = 1600) {
  return new Promise((n, i) => {
    if (t.type === "application/pdf") {
      if (t.size > 10 * 1024 * 1024) return i(new Error("PDF trop lourd (10 Mo max)"));
      let o = new FileReader();
      ((o.onload = () => n(o.result)),
        (o.onerror = () => i(new Error("Fichier illisible"))),
        o.readAsDataURL(t));
      return;
    }
    let s = new Image(),
      r = URL.createObjectURL(t);
    ((s.onload = () => {
      let o = Math.min(1, e / Math.max(s.width, s.height)),
        c = document.createElement("canvas");
      ((c.width = Math.round(s.width * o)),
        (c.height = Math.round(s.height * o)),
        c.getContext("2d").drawImage(s, 0, 0, c.width, c.height),
        URL.revokeObjectURL(r),
        n(c.toDataURL("image/jpeg", 0.8)));
    }),
      (s.onerror = () => i(new Error("Image illisible"))),
      (s.src = r));
  });
}
function $i({ accept: t = "image/*", camera: e = !0 } = {}) {
  return new Promise((n) => {
    let i = document.createElement("input");
    ((i.type = "file"),
      (i.accept = t),
      e && i.setAttribute("capture", "environment"),
      (i.onchange = async () => {
        let s = i.files[0];
        if (!s) return n(null);
        try {
          n({
            dataUrl: await bf(s),
            name: s.name,
          });
        } catch (r) {
          (me(r.message, !0), n(null));
        }
      }),
      i.click());
  });
}
async function md() {
  if (!("serviceWorker" in navigator) || !("PushManager" in window))
    throw new Error(
      "Notifications indisponibles ici (sur iPhone : ajoutez d'abord Rushly \xE0 l'\xE9cran d'accueil)",
    );
  if ((await Notification.requestPermission()) !== "granted")
    throw new Error("Notifications refus\xE9es dans le navigateur");
  let e = await (
    await navigator.serviceWorker.ready
  ).pushManager.subscribe({
    userVisibleOnly: !0,
    applicationServerKey: gf(X.me.vapid),
  });
  await W("/push/subscribe", {
    subscription: e.toJSON(),
  });
}
function q({ title: t, sub: e, kicker: n, backTo: i, close: s, right: r }) {
  let o = i || s;
  return _`<div class="top">
    ${o && _`<button class="iconbtn" aria-label=${s ? "Fermer" : "Retour"} onClick=${() => yi(i || "/")}><${N} n=${s ? "x" : "back"} /></button>`}
    <div class="grow">
      ${n && _`<div class="kicker">${n}</div>`}
      <h1 class=${o ? "sm" : ""}>${t}</h1>
      ${e && _`<div class="sub">${e}</div>`}
    </div>
    ${r}
  </div>`;
}
function _d({ items: t, path: e }) {
  return _`<nav class="nav"><div>${t.map((n) => {
    let i = n.to === "/" ? e === "/" : e.startsWith(n.to);
    return _`<a href=${"#" + n.to} class=${i ? "on" : ""} aria-current=${i ? "page" : void 0}><${N} n=${n.icon} />${n.label}</a>`;
  })}</div></nav>`;
}
function Td({ done: t, total: e }) {
  let n = e ? t / e : 0,
    i = 2 * Math.PI * 19;
  return e && t === e
    ? _`<div class="tile" style="background:var(--green);color:#fff;border-radius:50%"><${N} n="check" w=${3} /></div>`
    : _`<div class="ring"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" fill="none" style="stroke:var(--soft)" stroke-width="4"/>
    <circle cx="22" cy="22" r="19" fill="none" style="stroke:var(--green)" stroke-width="4" stroke-dasharray=${`${i * n} ${i}`} stroke-linecap="round"/></svg>${t}/${e}</div>`;
}
function Or({ value: t, onChange: e, label: n = "Photo", required: i }) {
  return t
    ? _`<div style="position:relative"><img class="photo" src=${t} alt="Photo jointe" /><button class="iconbtn" style="position:absolute;top:8px;right:8px" aria-label="Retirer la photo" onClick=${() => e(null)}><${N} n="x" /></button></div>`
    : _`<button type="button" class="btn block dashed" style=${i ? "border-color:var(--brand);color:var(--brand)" : ""} onClick=${async () => {
        let s = await $i();
        s && e(s.dataUrl);
      }}><${N} n="camera" />${n}</button>`;
}
var To,
  X,
  bo,
  W,
  ot,
  go,
  he,
  yi,
  vo,
  Ar,
  z,
  jt,
  Yt,
  Ue,
  Hn,
  Vt,
  pd,
  Tn,
  Xt,
  Wn,
  Ke,
  Gn,
  ht,
  gf,
  vf,
  N,
  Re,
  ke,
  hd,
  Io,
  Cr,
  et,
  Lt,
  bd,
  Be,
  bn,
  at,
  Kt,
  jn;
// ---- Ri
((To = new Set()),
  (X = {
    me: null,
    actor: null,
  }));
bo = new URLSearchParams(location.search).get("as");
((W = (t, e = {}) =>
  Ce(t, {
    method: "POST",
    body: e,
  })),
  (ot = async () =>
    _t({
      me: await Ce("/me"),
    })));
((he = (t) => {
  location.hash = "#" + t;
}),
  (yi = (t = "/") => (history.length > 1 ? history.back() : he(t))));
vo = () => new URLSearchParams(location.hash.split("?")[1] || "");
((Ar = (t) => String(t).padStart(2, "0")),
  (z = (t) => {
    let e = new Date(t);
    return `${e.getHours()}h${Ar(e.getMinutes())}`;
  }),
  (jt = (t) => {
    let e = Math.round((Date.now() - t) / 6e4);
    return e < 1 ? "\xE0 l'instant" : e < 60 ? `il y a ${e} min` : z(t);
  }),
  (Yt = (t) =>
    new Date(t).toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    })),
  (Ue = (t) =>
    new Date(t).toLocaleDateString("fr-FR", {
      weekday: "short",
      day: "numeric",
      month: "short",
    })),
  (Hn = (t) => new Date(t + "T12:00")),
  (Vt = (t = Date.now()) => {
    let e = new Date(t);
    return `${e.getFullYear()}-${Ar(e.getMonth() + 1)}-${Ar(e.getDate())}`;
  }),
  (pd = (t = "") =>
    t
      .split(/\s+/)
      .filter(Boolean)
      .map((e) => e[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "?"),
  (Tn = (t) => `${String(Math.round(t * 10) / 10).replace(".", ",")} \xB0C`),
  (Xt = (t) => {
    let e = Math.max(0, Math.round(t / 6e4));
    return `${Math.floor(e / 60)}h${Ar(e % 60)}`;
  }),
  (Wn = (t = "") => t.charAt(0).toUpperCase() + t.slice(1)),
  (Ke = (t) => ["owner", "manager"].includes(t?.member?.role)),
  (Gn = (t) => t?.est?.plan === "pro"),
  (ht = {
    owner: "G\xE9rant",
    manager: "Manager",
    employee: "Employ\xE9",
    extra: "Extra",
    hr: "RH / Administratif",
  }));
gf = (t) => {
  let e = atob((t + "=".repeat((4 - (t.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(e, (n) => n.charCodeAt(0));
};
((vf = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  tasks: "M4 4h16v16H4z M8 12l3 3 5-6",
  alert: "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z M12 9v4 M12 17h.01",
  swap: "M4 8h16 M16 4l4 4-4 4 M20 16H4 M8 12l-4 4 4 4",
  userplus: "M15 20c0-3-2.7-5-6-5s-6 2-6 5 M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M19 8v6 M16 11h6",
  plus: "M12 5v14 M5 12h14",
  minus: "M5 12h14",
  back: "M15 18l-6-6 6-6",
  chev: "M9 6l6 6-6 6",
  x: "M6 6l12 12 M18 6 6 18",
  check: "M5 12l5 5 9-10",
  camera: "M4 8h3l2-3h6l2 3h3v11H4z M12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
  bell: "M6 16v-5a6 6 0 1 1 12 0v5l2 2H4z M10 21a2 2 0 0 0 4 0",
  send: "M22 2 11 13 M22 2l-7 20-4-9-9-4z",
  thermo: "M14 14.8V4a2 2 0 1 0-4 0v10.8a4 4 0 1 0 4 0z",
  user: "M20 21c0-3.3-3.6-6-8-6s-8 2.7-8 6 M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z",
  users:
    "M16 21c0-2.8-2.7-5-6-5s-6 2.2-6 5 M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M21 21c0-2.4-1.5-4.3-3.6-4.8 M15.5 4.2a4 4 0 0 1 0 7.6",
  flame: "M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z",
  bar: "M5 3h14l-7 8z M12 11v9 M8 21h8",
  wrench: "M15 4a5 5 0 0 0-4.6 6.9L3 18.3 5.7 21l7.4-7.4A5 5 0 0 0 20 9l-3 3-3-3 3-3a5 5 0 0 0-2-2z",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2",
  msg: "M4 4h16v12H8l-4 4z",
  download: "M12 4v11 M7 10l5 5 5-5 M5 20h14",
  calendar: "M4 6h16v15H4z M4 10h16 M8 3v4 M16 3v4",
  file: "M6 3h8l5 5v13H6z M14 3v5h5",
  box: "M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M12 2v3 M12 19v3 M4.9 4.9l2.1 2.1 M17 17l2.1 2.1 M2 12h3 M19 12h3 M4.9 19.1 7 17 M17 7l2.1-2.1",
  card: "M3 6h18v12H3z M3 10h18",
  tablet: "M5 3h14v18H5z M11 18h2",
  sun: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z M12 1v2 M12 21v2 M4.2 4.2l1.4 1.4 M18.4 18.4l1.4 1.4 M1 12h2 M21 12h2 M4.2 19.8l1.4-1.4 M18.4 5.6l1.4-1.4",
  trophy: "M8 21h8 M12 17v4 M7 4h10v5a5 5 0 0 1-10 0z M7 6H4v1a3 3 0 0 0 3 3 M17 6h3v1a3 3 0 0 1-3 3",
  star: "M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3l-5.5 2.9 1-6.2L3 9.6l6.2-.9z",
  lock: "M6 11h12v10H6z M8 11V8a4 4 0 0 1 8 0v3",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 11v6 M12 7.5v.5",
  trash: "M4 7h16 M9 7V4h6v3 M6 7l1 14h10l1-14",
  bowl: "M3 11h18a9 9 0 0 1-18 0z M8 7c0-2 2-2 2-4 M13 7c0-2 2-2 2-4",
  ban: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M5.6 5.6l12.8 12.8",
  excl: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v6 M12 16.5v.5",
  logout: "M9 21H4V3h5 M16 17l5-5-5-5 M21 12H9",
  copy: "M8 8h12v12H8z M4 16V4h12",
  list: "M9 6h11 M9 12h11 M9 18h11 M4 6h.01 M4 12h.01 M4 18h.01",
}),
  (N = ({ n: t, s: e = 22, w: n = 2, fill: i }) =>
    _`<svg class="ic" viewBox="0 0 24 24" width=${e} height=${e} fill=${i ? "currentColor" : "none"} stroke="currentColor" stroke-width=${n} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${vf[t]} /></svg>`),
  (Re = () => _`<div class="loading">Chargement…</div>`),
  (ke = ({ error: t, reload: e }) =>
    _`<div class="card redbg"><b>${t.message}</b>${e && _`<div style="margin-top:10px"><button class="btn small" onClick=${e}>Réessayer</button></div>`}</div>`));
((hd = () => _`<a class="fab" href="#/signaler"><${N} n="alert" />Signaler</a>`),
  (Io = ({ on: t, late: e, big: n, onClick: i, label: s }) =>
    _`<button class="check ${n ? "big" : ""} ${t ? "on" : ""} ${e && !t ? "late" : ""}" aria-pressed=${!!t} aria-label=${s || "Cocher"} onClick=${i}>${t && _`<${N} n="check" s=${n ? 24 : 18} w=${3} />`}</button>`));
((Cr = ({ pct: t, orange: e }) =>
  _`<div class="progress ${e ? "orange" : ""}"><i style=${`width:${Math.round(t * 100)}%`}></i></div>`),
  (et = ({ options: t, value: e, onChange: n, brand: i, scroll: s }) =>
    _`<div class="chips ${s ? "scroll" : ""}">${t.map((r) => {
      let o = typeof r == "string" ? r : r.v,
        c = typeof r == "string" ? r : r.l;
      return _`<button type="button" class="chip ${e === o ? "on" : ""} ${i ? "brand" : ""}" aria-pressed=${e === o} onClick=${() => n(o)}>${r.icon && _`<${N} n=${r.icon} s=${18} />`}${c}</button>`;
    })}</div>`),
  (Lt = ({ options: t, value: e, onChange: n }) =>
    _`<div class="seg" role="tablist">${t.map((i) => _`<button role="tab" class=${e === i.v ? "on" : ""} aria-selected=${e === i.v} onClick=${() => n(i.v)}>${i.l}</button>`)}</div>`));
((bd = ({ id: t, alt: e = "Photo" }) =>
  t
    ? _`<a href=${`/api/files/${t}`} target="_blank" rel="noopener"><img class="photo" src=${`/api/files/${t}`} alt=${e} loading="lazy" /></a>`
    : null),
  (Be = ({ children: t, hint: e }) =>
    _`<div class="bottom"><div>${t}${e && _`<div class="hint">${e}</div>`}</div></div>`),
  (bn = ({ children: t, onClose: e }) =>
    _`<div class="modal" onClick=${(n) => n.target === n.currentTarget && e()}><div role="dialog" aria-modal="true">${t}</div></div>`),
  (at = ({ name: t, grey: e, small: n, href: i, dot: s }) =>
    i
      ? _`<a class="avatar ${e ? "grey" : ""} ${n ? "small" : ""}" href=${i} aria-label="Menu">${pd(t)}${s ? _`<span class="dot">${s}</span>` : ""}</a>`
      : _`<div class="avatar ${e ? "grey" : ""} ${n ? "small" : ""}">${pd(t)}</div>`),
  (Kt = {
    Client: {
      icon: "user",
      tile: "blue",
    },
    Cuisine: {
      icon: "flame",
      tile: "green",
    },
    Bar: {
      icon: "bar",
      tile: "brand",
    },
    Technique: {
      icon: "wrench",
      tile: "dark",
    },
    Sécurité: {
      icon: "shield",
      tile: "redl",
    },
  }),
  (jn = {
    plat: {
      l: "Plat",
      icon: "bowl",
      badge: "green",
    },
    epuise: {
      l: "\xC9puis\xE9",
      icon: "ban",
      badge: "",
    },
    allergie: {
      l: "Allergie",
      icon: "excl",
      badge: "red",
    },
    vip: {
      l: "VIP / Groupe",
      icon: "star",
      badge: "blue",
    },
    consigne: {
      l: "Consigne",
      icon: "msg",
      badge: "amber",
    },
  }));
async function xr(t, e, n) {
  let i;
  if (!t.done_at && t.photo_required) {
    let s = await $i();
    if (!s) return me("Photo de preuve demand\xE9e", !0);
    i = s.dataUrl;
  }
  let r = await n(() =>
    W(`/tasks/${t.id}/toggle`, {
      photo: i,
    }),
  );
  r && (pointsToast(r), e());
}
// L'écran de service de l'extra : 1 h avant → 1 h après sa mission, puis « Rallonger » (voir shiftOf côté serveur)
const inShift = (me) => me.member?.role === "extra" && me.shift?.state === "active";
function ExtendButton({ brand }) {
  let [busy, run] = te();
  return _`<button class="btn ${brand ? "brand" : ""} block big" disabled=${busy} onClick=${async () => {
    let r = await run(() => W("/extra/extend"));
    r && (await ot(), he("/"), me(`Service rallongé : écran ouvert jusqu'à ${z(r.until)}`));
  }}><${N} n="clock" />Je n'ai pas fini · Rallonger d'1 h</button>`;
}
// Dernière heure avant la fermeture : on prévient, pour ne pas être coupé en plein travail
function ShiftBanner() {
  let s = X.me.shift,
    t = Date.now();
  if (!inShift(X.me) || !s.end || t < s.end || s.until - t > (s.extended ? 18e5 : 36e5)) return null;
  return _`<div class="card amberbg"><div class="t">Votre service devait finir à ${z(s.end)}</div>
    <div class="s" style="margin:2px 0 12px">Cet écran se ferme à ${z(s.until)}.</div><${ExtendButton} /></div>`;
}
function ShiftClosed({ punched }) {
  let s = X.me.shift;
  if (s?.state !== "ended") return null;
  return _`<div class="card" style="border:2px solid var(--brand)"><div class="kicker">${s.post} · ${z(s.start)} – ${z(s.end)}</div>
    <h3 style="margin:4px 0">Votre service est terminé</h3>
    <div class="s" style="margin-bottom:14px">L'écran de service s'est fermé à ${z(s.until)}. ${punched ? "Vous êtes toujours pointé(e) : pensez à pointer votre départ." : "Merci et bon repos !"}</div>
    <${ExtendButton} brand />
    ${punched && _`<a class="btn dark block" style="margin-top:10px" href="#/moi">Pointer mon départ</a>`}
    <div class="s" style="margin-top:10px">Le manager est prévenu si vous rallongez.</div></div>`;
}
function Mr() {
  let t = X.me,
    {
      data: e,
      error: n,
      reload: i,
    } = Z("/home", {
      poll: 2e4,
    }),
    [, s] = te(),
    r = e?.infos?.map((l) => l.id).join(",");
  if (
    (ge(() => {
      r &&
        W("/infos/read", {
          ids: r.split(",").map(Number),
        }).catch(() => {});
    }, [r]),
    !e)
  )
    return n ? _`<${ke} error=${n} reload=${i} />` : _`<${Re} />`;
  let o = Ke(t),
    c = Date.now();
  return _`
    <div class="top">
      <div class="grow">
        <div class="kicker">Rushly · ${Ue(c)}</div>
        <h1>${kr(e.service)}</h1>
        <div class="meta"><span><${N} n="clock" s=${16} />Fin à ${z(e.service.end)}</span>${Gn(t) && _`<span><${N} n="users" s=${16} />${e.present} / ${e.staff} présents</span>`}</div>
      </div>
      <${at} name=${t.member.name} href=${o ? "#/menu" : "#/moi"} dot=${t.unread || null} />
    </div>

    ${
      o &&
      e.pending_punches > 0 &&
      _`<a class="card dark" href="#/depointages" style="display:flex;gap:12px;align-items:center;text-decoration:none">
      <${N} n="clock" /><b style="flex:1">${e.pending_punches} dépointage${e.pending_punches > 1 ? "s" : ""} à valider</b><${N} n="chev" /></a>`
    }

    <${ShiftBanner} />
    <${StartCard} staff=${e.staff} />

    <${HomeExtras} data=${e} />

    ${
      e.incidents_total > 0 &&
      _`<div class="card flush">
      <div style="padding:16px 16px 4px"><h3>Incidents ouverts <span class="count">${e.incidents_total}</span></h3></div>
      <div style="padding:0 12px 12px">${e.incidents.map(
        (
          l,
        ) => _`<a href=${`#/incidents/${l.id}`} class="row ${l.urgent ? "red" : ""}" style="border-radius:12px;border:0;margin-top:6px">
        <div class="tile ${l.urgent ? "red" : Kt[l.category].tile}"><${N} n=${l.title.includes("\xB0C") ? "thermo" : Kt[l.category].icon} /></div>
        <div class="grow"><div class="t">${l.title}</div><div class="s ${l.urgent ? "red" : ""}">${l.category} · ${jt(l.created_at)}</div></div>
        ${l.urgent ? _`<span class="urgent">URGENT</span>` : ""}</a>`,
      )}</div>
      ${e.incidents_total > e.incidents.length && _`<a class="row" href="#/incidents" style="min-height:44px;justify-content:center;color:var(--brand);font-weight:700">Voir les ${e.incidents_total} incidents</a>`}
    </div>`
    }

    ${e.late.map(
      (l) => _`<div class="card amberbg" style="display:flex;gap:12px;align-items:center">
      <div style="flex:1"><div class="kicker">En retard · prévu ${z(l.due_at)}</div><div class="t">${l.title}</div><div class="s">${l.who}</div></div>
      <button class="btn" style="color:var(--ink)" onClick=${() => xr(l, i, s)}><${N} n="check" />Fait</button></div>`,
    )}

    ${
      (e.checklists.length > 0 || e.hygiene?.total > 0) &&
      _`<div class="card"><h3>Checklists du service</h3>
      ${e.checklists.map((l) => {
        let p = l.after_at && l.after_at > c && !l.done;
        return _`<a href=${`#/checklist/${l.id}`} style="display:block;text-decoration:none;margin:12px 0;${p ? "color:var(--muted)" : ""}">
          <div style="display:flex;justify-content:space-between"><span>${l.title}${p ? ` \xB7 \xE0 partir de ${z(l.after_at)}` : ""}</span><b>${Math.round((l.done / (l.total || 1)) * 100)} %</b></div>
          <${Cr} pct=${l.done / (l.total || 1)} /></a>`;
      })}
      ${
        e.hygiene?.total > 0 &&
        _`<a href="#/hygiene" style="display:block;text-decoration:none;margin:12px 0">
        <div style="display:flex;justify-content:space-between"><span>Relevés températures</span><b>${e.hygiene.done} / ${e.hygiene.total}</b></div>
        <${Cr} pct=${e.hygiene.done / e.hygiene.total} orange /></a>`
      }
    </div>`
    }

    ${
      e.handover &&
      _`<a class="card" href="#/passation" style="display:flex;gap:12px;align-items:center;text-decoration:none">
      <div class="tile brand"><${N} n="swap" /></div>
      <div style="flex:1"><div class="t">Passation du ${e.handover.service_name.toLowerCase()}</div><div class="s">${e.handover.points} point${e.handover.points > 1 ? "s" : ""} · par ${e.handover.author}, ${z(e.handover.published_at)}</div></div>
      <span class="badge ${e.handover.read ? "green" : "amber"}">${e.handover.read ? "Lue" : "Non lue"}</span></a>`
    }

    <div style="display:flex;justify-content:space-between;align-items:center;margin:18px 2px 8px"><b style="color:var(--muted)">Infos du jour</b>
      ${o && _`<a class="link" href="#/infos">+ Ajouter</a>`}</div>
    ${e.infos.length ? _`<div class="chips">${e.infos.map((l) => _`<a href="#/infos" class="badge ${jn[l.kind].badge}" style="font-size:14px;padding:7px 12px;font-weight:600;text-decoration:none">${jn[l.kind].l} · ${l.text}</a>`)}</div>` : _`<div class="s">Aucune info pour aujourd'hui.</div>`}`;
}
function gd() {
  let t = X.me,
    [e, n] = Q(X.me.member.post ? "mine" : "all"),
    {
      data: i,
      error: s,
      reload: r,
    } = Z(`/tasks?scope=${e}`, {
      poll: 3e4,
    }),
    [, o] = te(),
    c = Date.now(),
    l = (u) =>
      u.total && u.done === u.total
        ? _`<div class="s green">Terminée · ${z(u.last_done)}</div>`
        : u.after_at && u.after_at > c
          ? _`<div class="s">À partir de ${z(u.after_at)}</div>`
          : _`<div class="s ${u.before_at && u.before_at < c ? "red" : ""}">${u.before_at ? `Avant ${z(u.before_at)}` : u.zone}</div>`,
    p = (u, f) => _`<div class="row ${f ? "late" : ""}">
    <${Io} big on=${!!u.done_at} late=${f} label=${u.title} onClick=${() => xr(u, r, o)} />
    <div class="grow"><div class="t n">${u.title}</div>
      <div class="s">${u.done_at ? `${u.done_name} \xB7 ${z(u.done_at)}` : [u.due_at && (f ? `Pr\xE9vu ${z(u.due_at)}` : z(u.due_at)), u.who && (u.assignee_id ? u.who : `Poste ${u.who}`)].filter(Boolean).join(" \xB7 ")}
      ${u.photo_required && !u.done_at ? _` · <span style="display:inline-flex;vertical-align:middle"><${N} n="camera" s=${14} /></span> photo` : ""}</div></div>
    ${u.priority === "haute" && !u.done_at && _`<span class="badge amber">Haute</span>`}
  </div>`;
  return _`
    <${q} title="Tâches" kicker=${i ? `${kr(i.service)} \xB7 ${Ue(c)}` : ""}
      right=${Ke(t) && _`<a class="iconbtn dark" href="#/tache/nouvelle" aria-label="Nouvelle tâche"><${N} n="plus" s=${26} /></a>`} />
    <${Lt} value=${e} onChange=${n} options=${[
      {
        v: "mine",
        l: If(t),
      },
      {
        v: "all",
        l: "Tous postes",
      },
      {
        v: "done",
        l: "Termin\xE9es",
      },
    ]} />
    ${
      i
        ? i.hidden
          ? _`<div class="card empty">Les tâches s'affichent 1 h avant votre service.</div>`
          : _`
      ${
        e !== "done" &&
        i.late.length > 0 &&
        _`<div class="sec red">En retard · ${i.late.length}</div>
        <div class="card flush" style="border-color:var(--warn)">${i.late.map((u) => p(u, !0))}</div>`
      }
      ${
        i.checklists.length > 0 &&
        _`<div class="sec">Checklists du service</div><div class="card flush">
        ${i.checklists.map(
          (u) => _`<a class="row" href=${`#/checklist/${u.id}`}><${Td} done=${u.done} total=${u.total} />
          <div class="grow"><div class="t">${u.title}</div>${l(u)}</div><${N} n="chev" /></a>`,
        )}</div>`
      }
      ${
        e !== "done"
          ? _`<div class="sec">À faire · ${i.todo.length}</div>
        ${i.todo.length ? _`<div class="card flush">${i.todo.map((u) => p(u, !1))}</div>` : _`<div class="card empty">Rien à faire pour l'instant.</div>`}`
          : _`<div class="sec">Tâches terminées · ${i.done.length}</div>
        ${i.done.length ? _`<div class="card flush">${i.done.map((u) => p(u, !1))}</div>` : _`<div class="card empty">Aucune tâche terminée.</div>`}`
      }
    `
        : s
          ? _`<${ke} error=${s} reload=${r} />`
          : _`<${Re} />`
    }`;
}
function vd({ id: t }) {
  let {
      data: e,
      error: n,
      reload: i,
    } = Z(`/checklists/${t}`, {
      poll: 2e4,
    }),
    [, s] = te();
  if (!e) return n ? _`<${ke} error=${n} reload=${i} />` : _`<${Re} />`;
  let r = e.items.filter((c) => c.done_at).length,
    o = r / (e.items.length || 1);
  return _`
    <${q} backTo="/taches" title=${e.title} sub=${`Poste ${e.zone}${e.before_at ? ` \xB7 avant ${z(e.before_at)}` : ""}${e.after_at ? ` \xB7 \xE0 partir de ${z(e.after_at)}` : ""}`} />
    <div style="display:flex;justify-content:space-between;font-size:15px"><span>${r} sur ${e.items.length} faites</span><b>${Math.round(o * 100)} %</b></div>
    <div style="margin-bottom:16px"><${Cr} pct=${o} /></div>
    <${PaceBanner} data=${e} />
    <div class="card flush">${e.items.map(
      (c) => _`<div class="row ${c.done_at ? "" : "cream"}">
      <${Io} big on=${!!c.done_at} label=${c.title} onClick=${() => paceBlocked(e, c) || xr(c, i, s)} />
      <div class="grow"><div class="t ${c.done_at ? "n" : ""}">${c.title}</div>
        ${c.done_at ? _`<div class="s">${c.done_name} · ${z(c.done_at)}${c.photo_file ? _` · <a href=${`/api/files/${c.photo_file}`} target="_blank">photo</a>` : ""}</div>` : _`<div class="s ${c.photo_required ? "brand" : ""}">${c.photo_required ? "Photo de preuve demand\xE9e" : "\xC0 faire"}${durationHint(c, e)}</div>`}</div>
      ${!c.done_at && !!c.photo_required && _`<button class="btn dark small" onClick=${() => paceBlocked(e, c) || xr(c, i, s)}><${N} n="camera" s=${18} />Photo</button>`}
    </div>`,
    )}</div>
    <a class="btn block" href="#/signaler" style="margin-top:16px"><span style="color:var(--brand)"><${N} n="alert" /></span>Un problème ? Signaler</a>`;
}
function Id() {
  let t = X.me.est.settings.posts,
    e = Z("/team"),
    [n, i] = Q({
      title: "",
      post: t[0],
      assignee_id: null,
      due: "end",
      time: "",
      priority: "normale",
      photo_required: !1,
    }),
    [s, r] = Q(!1),
    [o, c] = te(),
    l = (h) => (b) =>
      i({
        ...n,
        [h]: b,
      }),
    p = () => {
      if (n.due === "15") return Date.now() + 15 * 6e4;
      if (n.due === "60") return Date.now() + 36e5;
      if (n.due === "end") return X.me.service.end;
      if (n.due === "time" && n.time) {
        let [h, b] = n.time.split(":"),
          g = new Date();
        return (
          g.setHours(+h, +b, 0, 0),
          g < Date.now() - 6 * 36e5 && g.setDate(g.getDate() + 1),
          g.getTime()
        );
      }
      return null;
    },
    u = e.data?.find((h) => h.id === n.assignee_id),
    f = n.assignee_id
      ? u?.name
      : {
          Plonge: "la Plonge",
          Bar: "le Bar",
          Salle: "la Salle",
          Cuisine: "la Cuisine",
        }[n.post] || n.post,
    T = async () => {
      if (!n.title.trim()) return me("\xC9crivez la t\xE2che", !0);
      (await c(
        () =>
          W("/tasks", {
            title: n.title,
            post: n.assignee_id ? "" : n.post,
            assignee_id: n.assignee_id,
            due_at: p(),
            priority: n.priority,
            photo_required: n.photo_required,
          }),
        "T\xE2che cr\xE9\xE9e",
      )) && he("/taches");
    };
  return _`<div class="app nonav" style="padding:0">
    <${q} close title="Nouvelle tâche" />
    <label class="lbl">Quoi ?</label>
    <input class="input strong" value=${n.title} onInput=${(h) => l("title")(h.target.value)} placeholder="Dresser la salle du fond" />
    <label class="lbl">Pour qui ?</label>
    <div class="chips">${t.map(
      (h) =>
        _`<button class="chip ${!n.assignee_id && n.post === h ? "on" : ""}" onClick=${() =>
          i({
            ...n,
            post: h,
            assignee_id: null,
          })}>${h}</button>`,
    )}
      <button class="chip ${n.assignee_id ? "on" : ""}" onClick=${() => r(!s)}><${N} n="user" s=${18} />${u ? u.name : "Une personne"}</button></div>
    ${
      s &&
      _`<div class="card flush" style="margin-top:10px">${(e.data || [])
        .filter((h) => h.active && h.role !== "hr")
        .map(
          (h) => _`<button class="row" onClick=${() => {
            (i({
              ...n,
              assignee_id: h.id,
            }),
              r(!1));
          }}>
      <${at} name=${h.name} grey small /><div class="grow"><div class="t">${h.name}</div><div class="s">${h.post || ""}</div></div></button>`,
        )}</div>`
    }
    <div class="s" style="margin-top:8px">${n.assignee_id ? `Seul(e) ${u?.name} la verra.` : `Tout le monde au poste ${n.post} la verra, extras compris.`}</div>
    <label class="lbl">Avant quelle heure ?</label>
    <div class="chips">
      ${[
        ["15", "Dans 15 min"],
        ["60", "Dans 1 h"],
      ].map(
        ([h, b]) =>
          _`<button class="chip ${n.due === h ? "on" : ""}" onClick=${() => l("due")(h)}>${b}</button>`,
      )}
      <input type="time" class="chip ${n.due === "time" ? "on" : ""}" style="width:120px" value=${n.time} aria-label="Heure précise" onInput=${(
        h,
      ) =>
        i({
          ...n,
          due: "time",
          time: h.target.value,
        })} />
      <button class="chip ${n.due === "end" ? "on" : ""}" onClick=${() => l("due")("end")}>Fin du service</button>
    </div>
    <label class="lbl">Priorité</label>
    <div class="split"><button class="btn ${n.priority === "normale" ? "dark" : ""}" onClick=${() => l("priority")("normale")}>Normale</button>
      <button class="btn ${n.priority === "haute" ? "brand" : ""}" onClick=${() => l("priority")("haute")}>Haute</button></div>
    <label class="card" style="display:flex;gap:12px;align-items:center;margin-top:16px;cursor:pointer"><${N} n="camera" /><b style="flex:1">Demander une photo de preuve</b>
      <input type="checkbox" style="width:24px;height:24px" checked=${n.photo_required} onChange=${(h) => l("photo_required")(h.target.checked)} /></label>
    <${Be}><button class="btn block big brand" disabled=${o} onClick=${T}>Créer et prévenir ${f}</button>
      <div class="hint"><a class="link" href="#/modele/nouveau">Tâche qui revient ? Créer un modèle de checklist</a></div><//>
  </div>`;
}
function yd() {
  let { data: t, error: e, reload: n } = Z("/templates"),
    i = X.me.est.settings.services,
    s = (r) =>
      r.services === "all"
        ? "Tous les services"
        : r.services
            .split(",")
            .map((o) => i.find((c) => c.id === o)?.name || o)
            .join(", ");
  return _`<${q} backTo="/menu" title="Checklists" sub="Modèles créés une fois, générés à chaque service" />
    ${
      t
        ? _`
      ${["service", "nettoyage"].map(
        (r) => _`<div class="sec">${r === "service" ? "Service" : "Plan de nettoyage (HACCP)"}</div>
        <div class="card flush">${t
          .filter((o) => o.kind === r)
          .map(
            (o) => _`<a class="row" href=${`#/modele/${o.id}`}>
          <div class="tile"><${N} n=${r === "service" ? "list" : "shield"} /></div>
          <div class="grow"><div class="t">${o.title}</div><div class="s">${o.zone} · ${s(o)} · ${o.items.length} points · ${
            o.days === "1111111"
              ? "tous les jours"
              : o.days
                  .split("")
                  .map((c, l) => (c === "1" ? Sd[l] : "\xB7"))
                  .join(" ")
          }</div></div><${N} n="chev" /></a>`,
          )}
          ${!t.some((o) => o.kind === r) && _`<div class="empty">Aucun modèle</div>`}</div>`,
      )}`
        : e
          ? _`<${ke} error=${e} reload=${n} />`
          : _`<${Re} />`
    }
    <${Be}><a class="btn block big brand" href="#/modele/nouveau">+ Nouveau modèle</a><//>`;
}
function $d({ id: t }) {
  let e = t === "nouveau",
    { data: n } = Z(e ? null : "/templates"),
    i = X.me.est.settings.services,
    [s, r] = Q(null),
    [o, c] = te();
  if (
    (ge(() => {
      if (e)
        r({
          title: "",
          zone: "Salle",
          kind: "service",
          days: "1111111",
          services: "all",
          before_time: "",
          after_time: "",
          items: [
            {
              label: "",
              photo: !1,
            },
          ],
        });
      else if (n) {
        let g = n.find(($) => $.id === Number(t));
        g &&
          r({
            ...g,
            before_time: g.before_time || "",
            after_time: g.after_time || "",
          });
      }
    }, [n]),
    !s)
  )
    return _`<${Re} />`;
  let l = (g) => ($) =>
      r({
        ...s,
        [g]: $,
      }),
    p = (g, $) =>
      l("items")(
        s.items.map((y, G) =>
          G === g
            ? {
                ...y,
                ...$,
              }
            : y,
        ),
      ),
    u = (g, $) => {
      let y = [...s.items],
        [G] = y.splice(g, 1);
      (y.splice(g + $, 0, G), l("items")(y));
    },
    f = s.services === "all" ? i.map((g) => g.id) : s.services.split(","),
    T = (g) => {
      let $ = f.includes(g) ? f.filter((y) => y !== g) : [...f, g];
      $.length && l("services")($.length === i.length ? "all" : $.join(","));
    },
    h = async () => {
      (await c(
        () =>
          Ce(e ? "/templates" : `/templates/${t}`, {
            method: e ? "POST" : "PUT",
            body: s,
          }),
        "Mod\xE8le enregistr\xE9",
      )) && he("/modeles");
    },
    b = async () => {
      confirm("Supprimer ce mod\xE8le ? Les checklists d\xE9j\xE0 g\xE9n\xE9r\xE9es restent.") &&
        (await c(
          () =>
            Ce(`/templates/${t}`, {
              method: "DELETE",
            }),
          "Mod\xE8le supprim\xE9",
        )) &&
        he("/modeles");
    };
  return _`<div class="app nonav" style="padding:0">
    <${q} backTo="/modeles" title="Modèle de checklist" sub="Créé une fois, généré à chaque service" />
    <input class="input strong" style="border:2px solid var(--ink)" placeholder="Mise en place salle" value=${s.title} onInput=${(g) => l("title")(g.target.value)} />
    <label class="lbl">Type</label>
    <${Lt} value=${s.kind} onChange=${l("kind")} options=${[
      {
        v: "service",
        l: "Service",
      },
      {
        v: "nettoyage",
        l: "Nettoyage (HACCP)",
      },
    ]} />
    <label class="lbl" style="margin-top:0">Zone</label>
    <${et} value=${s.zone} onChange=${l("zone")} options=${["Salle", "Bar", "Cuisine", "Terrasse", "Plonge"]} />
    <label class="lbl">Quand ?</label>
    <div class="days">${Sd.map(
      (g, $) =>
        _`<button class=${s.days[$] === "1" ? "on" : ""} aria-pressed=${s.days[$] === "1"} onClick=${() =>
          l("days")(
            s.days
              .split("")
              .map((y, G) => (G === $ ? (y === "1" ? "0" : "1") : y))
              .join(""),
          )}>${g}</button>`,
    )}</div>
    <div class="split" style="margin-top:10px">${i.map((g) => _`<button class="btn ${f.includes(g.id) ? "dark" : ""}" onClick=${() => T(g.id)}>${g.name}</button>`)}</div>
    <div class="split" style="margin-top:4px">
      <div><label class="lbl">À finir avant</label><input type="time" class="input" value=${s.before_time} onInput=${(g) => l("before_time")(g.target.value)} /></div>
      <div><label class="lbl">À partir de</label><input type="time" class="input" value=${s.after_time} onInput=${(g) => l("after_time")(g.target.value)} /></div>
    </div>
    <label class="lbl">Points à cocher · ${s.items.filter((g) => g.label.trim()).length}</label>
    <div class="card flush">${s.items.map(
      (g, $) => _`<div class="row" style="min-height:56px;padding:8px 10px;gap:6px">
      <div style="display:flex;flex-direction:column">
        <button class="link" style="text-decoration:none;color:var(--muted)" disabled=${$ === 0} aria-label="Monter" onClick=${() => u($, -1)}>▲</button>
        <button class="link" style="text-decoration:none;color:var(--muted)" disabled=${$ === s.items.length - 1} aria-label="Descendre" onClick=${() => u($, 1)}>▼</button></div>
      <input class="input" style="border:0;min-height:44px;padding:8px" placeholder="Nouveau point" value=${g.label} onInput=${(
        y,
      ) =>
        p($, {
          label: y.target.value,
        })} />
      <select class="chip ${g.min_sec ? "on" : ""}" style="padding:6px 6px;max-width:92px" title="Durée minimale : on ne peut pas cocher ce point plus vite" aria-label="Durée minimale"
        value=${g.min_sec || 0} onChange=${(y) => p($, { min_sec: Number(y.target.value) })}>${MIN_OPTIONS.map((m) => _`<option value=${m}>${minLabel(m)}</option>`)}</select>
      <button class="chip ${g.photo ? "on brand" : ""}" style="padding:6px 10px" aria-pressed=${g.photo} title="Photo de preuve" aria-label="Photo de preuve" onClick=${() =>
        p($, {
          photo: !g.photo,
        })}><${N} n="camera" s=${16} /></button>
      <button class="iconbtn" style="width:40px;height:40px;border:0" aria-label="Supprimer le point" onClick=${() => l("items")(s.items.filter((y, G) => G !== $))}><${N} n="trash" s=${18} /></button>
    </div>`,
    )}</div>
    <button class="btn block dashed" onClick=${() =>
      l("items")([
        ...s.items,
        {
          label: "",
          photo: !1,
        },
      ])}>+ Ajouter un point</button>
    ${!e && _`<div style="text-align:center;margin-top:18px"><button class="link red" onClick=${b}>Supprimer ce modèle</button></div>`}
    <${Be}><button class="btn block big brand" disabled=${o} onClick=${h}>Enregistrer le modèle</button><//>
  </div>`;
}
function Rd() {
  let t = X.me,
    [e, n] = Q({
      category: null,
      title: "",
      photo: null,
      urgent: !1,
      description: "",
    }),
    [i, s] = Q(!1),
    [r, o] = te(),
    c = (p) => (u) =>
      n({
        ...e,
        [p]: u,
      }),
    l = async () => {
      (await o(
        () => W("/incidents", e),
        e.urgent ? "Incident urgent envoy\xE9, les managers sont pr\xE9venus" : "Incident signal\xE9",
      )) && (X.onSignalDone ? X.onSignalDone() : he("/incidents"));
    };
  return _`<div class="app nonav" style="padding:0">
    <${q} backTo="/" title="Signaler" sub=${`${kr(t.service)}${t.member?.post ? ` \xB7 ${t.member.post}` : ""} \xB7 ${z(Date.now())}`} />
    <div class="sec" style="margin-top:0">1 · Catégorie</div>
    <div class="grid3">${Object.keys(Kt).map(
      (
        p,
      ) => _`<button class="cat ${e.category === p ? "on" : ""}" aria-pressed=${e.category === p} onClick=${() =>
        n({
          ...e,
          category: p,
          title: e.category === p ? e.title : "",
        })}>
      <span style=${e.category === p ? "" : `color:${yf[p]}`}><${N} n=${Kt[p].icon} s=${26} /></span>${p}</button>`,
    )}</div>
    <div class="sec">2 · En quelques mots</div>
    <input class="input strong" style=${e.title ? "border:2px solid var(--ink)" : ""} placeholder="Ex. : frigo du bar à 7 °C" value=${e.title} maxlength="120" onInput=${(p) => c("title")(p.target.value)} />
    ${e.category && _`<div class="chips" style="margin-top:10px">${Sf[e.category].map((p) => _`<button class="chip ${e.title === p ? "on" : ""}" onClick=${() => c("title")(p)}>${p}</button>`)}</div>`}
    ${i ? _`<textarea class="input" style="margin-top:12px" placeholder="Détails (facultatif)" value=${e.description} onInput=${(p) => c("description")(p.target.value)} />` : _`<div style="margin-top:10px"><button class="link" onClick=${() => s(!0)}>+ Ajouter une description</button></div>`}
    <div class="split" style="margin-top:16px;align-items:start">
      <${Or} value=${e.photo} onChange=${c("photo")} />
      <button class="btn ${e.urgent ? "redfill" : "redo"}" aria-pressed=${e.urgent} onClick=${() => c("urgent")(!e.urgent)}><${N} n="bell" />Urgent</button>
    </div>
    ${e.urgent && _`<div class="s red" style="margin-top:8px">Urgent : les managers sont notifiés tout de suite.</div>`}
    <${Be} hint="Photo et description facultatives"><button class="btn block big brand" disabled=${r || !e.category || !e.title.trim()} onClick=${l}><${N} n="send" />Envoyer</button><//>
  </div>`;
}
function Ld() {
  let [t, e] = Q("open"),
    {
      data: n,
      error: i,
      reload: s,
    } = Z("/incidents", {
      poll: 2e4,
    }),
    r = (o) =>
      o.status === "r\xE9solu"
        ? _`<a class="row" href=${`#/incidents/${o.id}`}><div class="tile green"><${N} n="check" /></div>
        <div class="grow"><div class="t">${o.title}</div><div class="s">${o.category} · « ${o.resolution} » · ${o.resolved_name}, ${z(o.resolved_at)}</div></div></a>`
        : _`<a class="row ${o.urgent ? "red" : ""}" href=${`#/incidents/${o.id}`}><div class="tile ${o.urgent ? "red" : Kt[o.category].tile}"><${N} n=${Kt[o.category].icon} /></div>
        <div class="grow"><div class="t">${o.title}</div><div class="s ${o.urgent ? "red" : ""}">${o.category} · ${o.by} · ${z(o.created_at)}</div></div>
        ${o.urgent ? _`<span class="urgent">URGENT</span>` : _`<${N} n="chev" />`}</a>`;
  return _`<${q} title="Incidents" kicker=${`${kr(X.me.service)} \xB7 ${Ue(Date.now())}`} />
    ${
      n
        ? _`
      <${Lt} value=${t} onChange=${e} options=${[
        {
          v: "open",
          l: `Ouverts (${n.open.length})`,
        },
        {
          v: "resolved",
          l: `R\xE9solus (${n.resolved.length})`,
        },
      ]} />
      ${
        t === "open"
          ? _`
        ${n.open.length ? n.open.map((o) => _`<div class="card flush" style=${o.urgent ? "border-color:var(--alert)" : ""}>${r(o)}</div>`) : _`<div class="card empty">Aucun incident ouvert. Bon service !</div>`}
        ${n.resolved.length > 0 && _`<div class="sec">Résolus récemment</div><div class="card flush">${n.resolved.slice(0, 3).map(r)}</div>`}`
          : n.resolved.length
            ? _`<div class="card flush">${n.resolved.map(r)}</div>`
            : _`<div class="card empty">Aucun incident résolu ces 12 dernières heures.</div>`
      }
      <div class="note"><${N} n="info" s=${16} />Un incident encore ouvert à la fin du service passe tout seul dans la passation.</div>`
        : i
          ? _`<${ke} error=${i} reload=${s} />`
          : _`<${Re} />`
    }`;
}
function Nd({ id: t }) {
  let e = X.me,
    { data: n, error: i, reload: s } = Z(`/incidents/${t}`),
    [r, o] = Q(""),
    [c, l] = te();
  if (!n) return i ? _`<${ke} error=${i} reload=${s} />` : _`<${Re} />`;
  let p = n.status === "ouvert",
    u = async () => {
      if (!r.trim()) return yi("/incidents");
      (await l(
        () =>
          W(`/incidents/${t}/note`, {
            text: r,
          }),
        "Note ajout\xE9e",
      )) && (o(""), s());
    },
    f = async () => {
      if (!r.trim()) return me("Ajoutez une note de r\xE9solution", !0);
      (await l(
        () =>
          W(`/incidents/${t}/resolve`, {
            resolution: r,
          }),
        "Incident r\xE9solu",
      )) && yi("/incidents");
    };
  return _`<div class="app nonav" style="padding:0">
    <div class="top"><button class="iconbtn" aria-label="Retour" onClick=${() => yi("/incidents")}><${N} n="back" /></button><div class="grow"></div>
      <span class="badge ${p ? "redfill" : "green"}" style="font-size:13px;padding:6px 12px">${p ? (n.urgent ? "URGENT \xB7 OUVERT" : "OUVERT") : "R\xC9SOLU"}</span></div>
    <div class="s" style="display:flex;gap:6px;align-items:center;font-weight:600;color:var(--muted)"><${N} n=${Kt[n.category].icon} s=${16} />${n.category}</div>
    <h1 class="sm" style="margin-bottom:14px">${n.title}</h1>
    ${n.photo_file && _`<div style="margin-bottom:12px"><${bd} id=${n.photo_file} /></div>`}
    ${n.description && _`<div class="card">${n.description}</div>`}
    <div class="card"><div class="sec" style="margin-top:0">Suivi</div>
      ${n.events.map((T) => _`<div style="display:flex;gap:14px;margin:6px 0"><b style="width:46px;flex:none">${z(T.at)}</b><span>${T.text}</span></div>`)}</div>
    ${
      p &&
      (e.member.role !== "extra" || inShift(e)) &&
      _`<div class="card"><div class="sec" style="margin-top:0">Note de résolution</div>
      <${et} value=${r} onChange=${o} options=${$f} />
      <textarea class="input" style="margin-top:12px" placeholder="Ce qui a été fait…" value=${r} onInput=${(T) => o(T.target.value)} /></div>
      <${Be}><div class="split" style="gap:10px"><button class="btn big" style="flex:.8" disabled=${c} onClick=${u}>Garder ouvert</button>
        <button class="btn big green" disabled=${c} onClick=${f}><${N} n="check" />Résolu</button></div><//>`
    }
  </div>`;
}
function Ad() {
  let t = X.me,
    { data: e, loading: n, error: i, reload: s } = Z("/handover/latest"),
    [r, o] = te();
  if (i) return _`<${ke} error=${i} reload=${s} />`;
  if (n && !e) return _`<${Re} />`;
  let c =
    Ke(t) && _`<a class="btn dark small" href="#/passation/rediger"><${N} n="plus" s=${18} />Rédiger</a>`;
  if (!e)
    return _`<${q} title="Passation" right=${c} /><div class="card empty">Aucune passation publiée pour l'instant.</div>`;
  let l = Dr.filter((T) => e.sections[T]?.trim()),
    p = Dr.filter((T) => !e.sections[T]?.trim()),
    u = e.reads.filter((T) => T.member_id !== t.member.id),
    f = async () => {
      (await o(() => W(`/handover/${e.id}/read`), "Lecture confirm\xE9e")) && s();
    };
  return _`
    <div class="top"><div class="grow"><div class="sub">Du ${e.service_name.toLowerCase()} · par ${e.author}, ${z(e.published_at)}</div><h1>Passation</h1></div>
      <div style="display:flex;gap:8px;align-items:center"><span class="badge ${e.read ? "green" : "amber"}">${e.read ? "Lue" : "Non lue"}</span>${c}</div></div>
    ${
      e.auto.length > 0 &&
      _`<div class="sec">Reste à régler</div>
      ${e.auto.map((T) =>
        T.type === "incident"
          ? _`<a class="card ${T.resolved ? "" : "redbg"}" href=${`#/incidents/${T.id}`} style="display:flex;gap:12px;text-decoration:none;${T.resolved ? "opacity:.6" : ""}">
            <span style=${T.resolved ? "color:var(--green)" : ""}><${N} n=${T.resolved ? "check" : "alert"} s=${26} /></span>
            <div><div class="t">${T.title}</div><div class="s ${T.resolved ? "green" : "red"}">${T.resolved ? "R\xE9gl\xE9 depuis" : `${T.sub}${T.last && !T.last.startsWith("Signal\xE9") ? ` \xB7 ${T.last.replace(/^Note : /, "")}` : ""}`}</div></div></a>`
          : _`<div class="card" style="display:flex;gap:12px;align-items:center"><span style="width:22px;height:22px;border:2px solid var(--muted);border-radius:5px;flex:none"></span>
            <div><div class="t">${T.title}</div><div class="s">${T.sub}</div></div></div>`,
      )}`
    }
    <div class="sec">Notes du manager</div>
    <div class="card flush">
      ${l.map((T) => _`<div class="kv"><b>${T}</b><span style="white-space:pre-wrap">${e.sections[T]}</span></div>`)}
      ${p.length > 0 && _`<div class="kv"><b style="color:var(--muted)">${p.join(", ")}</b><span class="sub" style="font-size:15px">Rien à signaler</span></div>`}
    </div>
    ${e.read ? _`<div class="card greenbg" style="text-align:center;font-weight:700">Lu à ${z(e.reads.find((T) => T.member_id === t.member.id).at)}</div>` : _`<button class="btn block big green" style="margin-top:8px" disabled=${r} onClick=${f}><${N} n="check" w=${3} />J'ai lu</button>`}
    ${
      u.length > 0 &&
      _`<div class="s" style="text-align:center;margin-top:8px">Déjà lu par ${u
        .map((T) => `${T.name} (${z(T.at)})`)
        .join(", ")
        .replace(/, ([^,]*)$/, " et $1")}</div>`
    }`;
}
function wd() {
  let t = X.me,
    { data: e, error: n, reload: i } = Z("/handover/draft"),
    [s, r] = Q(null),
    [o, c] = Q("Divers"),
    [l, p] = te(),
    u = _n({});
  if (
    (ge(() => {
      e && !s && r(Object.fromEntries(Dr.map((b) => [b, e.sections[b] || ""])));
    }, [e]),
    !e || !s)
  )
    return n ? _`<${ke} error=${n} reload=${i} />` : _`<${Re} />`;
  let f = () =>
      Ce("/handover/draft", {
        method: "PUT",
        body: {
          sections: s,
        },
      }).catch(() => {}),
    T = (b) => {
      let g = s[o];
      (r({
        ...s,
        [o]:
          (g
            ? g.trimEnd() +
              `
`
            : "") + b,
      }),
        setTimeout(() => u.current[o]?.focus(), 0));
    },
    h = async () => {
      (await p(
        () =>
          W("/handover/publish", {
            sections: s,
          }),
        "Passation publi\xE9e, l'\xE9quipe est pr\xE9venue",
      )) && he("/passation");
    };
  return _`<div class="app nonav" style="padding:0">
    <${q} backTo="/passation" title="Passation" sub=${`${Wn(e.service.name.toLowerCase())} \u2192 ${e.next_name.toLowerCase()} \xB7 par ${t.member.name}`}
      right=${_`<span class="badge ${e.published_at ? "green" : "amber"}" style="font-size:13px;padding:6px 10px">${e.published_at ? "Publi\xE9e" : "Brouillon"}</span>`} />
    <div class="card"><div class="sec" style="margin-top:0">Repris automatiquement</div>
      ${
        e.auto.length
          ? e.auto.map(
              (b) => _`<div style="display:flex;gap:12px;align-items:center;margin:10px 0">
        <div class="tile ${b.type === "incident" ? "red" : ""}" style="width:36px;height:36px"><${N} n=${b.type === "incident" ? "alert" : "tasks"} s=${18} /></div>
        <div><div class="t" style="font-size:15px">${b.title}</div><div class="s">${b.sub}</div></div></div>`,
            )
          : _`<div class="s">Aucun incident ouvert ni tâche en suspens.</div>`
      }</div>
    <div class="card flush">${Dr.map(
      (b) => _`<div class="kv" style="align-items:center"><b>${b}</b>
      <textarea ref=${(g) => {
        u.current[b] = g;
      }} rows="1" placeholder="+ Ajouter" value=${s[b]} onFocus=${() => c(b)} onBlur=${f}
        onInput=${(g) => {
          (r({
            ...s,
            [b]: g.target.value,
          }),
            (g.target.style.height = "auto"),
            (g.target.style.height = g.target.scrollHeight + "px"));
        }} /></div>`,
    )}</div>
    <div style="font-weight:600;color:var(--muted);margin:16px 2px 8px">Phrases prêtes <span class="s">(ajoutées dans « ${o} »)</span></div>
    <div class="chips">${Rf.map((b) => _`<button class="chip" onMouseDown=${(g) => g.preventDefault()} onClick=${() => T(b)}>${b.replace(/ : $/, "")}</button>`)}</div>
    <${Be} hint="Chacun confirme sa lecture : « lu par Karim, 9h12 »"><button class="btn block big dark" disabled=${l} onClick=${h}>${e.published_at ? "Republier" : "Publier"} pour l'équipe du ${e.next_name.toLowerCase()}</button><//>
  </div>`;
}
function Cd() {
  let t = X.me,
    e = Ke(t),
    { data: n, error: i, reload: s } = Z("/infos"),
    [r, o] = Q("plat"),
    [c, l] = Q(""),
    [p, u] = te(),
    f = async () => {
      (await u(
        () =>
          W("/infos", {
            kind: r,
            text: c,
          }),
        "Info publi\xE9e",
      )) && (l(""), s());
    },
    T = async (h) => {
      (await u(
        () =>
          Ce(`/infos/${h}`, {
            method: "DELETE",
          }),
        "Info retir\xE9e",
      )) && s();
    };
  return _`<${q} backTo="/" title="Infos du jour" sub=${`${Wn(Yt(Date.now()))} \xB7 expirent \xE0 minuit`} />
    ${
      e &&
      _`
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">${Object.entries(jn).map(([h, b]) => _`<button class="cat ${r === h ? "on" : ""}" style="padding:10px 2px;font-size:13px" aria-pressed=${r === h} onClick=${() => o(h)}><${N} n=${b.icon} />${b.l.split(" ")[0]}</button>`)}</div>
      <label class="lbl">Message</label>
      <textarea class="input" style=${c ? "border:2px solid var(--ink)" : ""} maxlength="200" placeholder="Table 7 : allergie aux fruits à coque" value=${c} onInput=${(h) => l(h.target.value)} />
      <button class="btn block big brand" style="margin-top:12px" disabled=${p || !c.trim()} onClick=${f}>Publier pour l'équipe</button>`
    }
    <div class="sec">Publiées aujourd'hui</div>
    ${
      n
        ? n.length
          ? _`<div class="card flush">${n.map(
              (h) => _`<div class="row">
      <span class="badge ${jn[h.kind].badge}" style="min-width:64px;justify-content:center">${jn[h.kind].l.split(" ")[0]}</span>
      <div class="grow"><div class="t n">${h.text}</div><div class="s">${z(h.created_at)} · lu par ${h.reads} sur ${h.staff}</div></div>
      ${e && _`<button class="iconbtn" style="border:0;width:40px;height:40px" aria-label="Retirer" onClick=${() => T(h.id)}><${N} n="trash" s=${18} /></button>`}</div>`,
            )}</div>`
          : _`<div class="card empty">Aucune info aujourd'hui.</div>`
        : i
          ? _`<${ke} error=${i} />`
          : _`<${Re} />`
    }`;
}
function Od() {
  let [t, e] = Q("all"),
    [n, i] = Q(7),
    { data: s, error: r, reload: o } = Z(`/history?type=${t}&days=${n}`),
    c = [];
  for (let p of s || []) {
    let u = new Date(p.at).toDateString();
    (c.at(-1)?.k !== u &&
      c.push({
        k: u,
        at: p.at,
        items: [],
      }),
      c.at(-1).items.push(p));
  }
  let l = (p) => {
    let u = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(p).setHours(0, 0, 0, 0)) / 864e5);
    return `${u === 0 ? "Aujourd'hui \xB7 " : u === 1 ? "Hier \xB7 " : ""}${Yt(p)}`;
  };
  return _`<${q} backTo="/menu" title="Historique" right=${_`<button class="btn small" onClick=${() => i(n === 7 ? 30 : n === 30 ? 90 : 7)}><${N} n="calendar" s=${18} />${n} jours</button>`} />
    <${et} scroll value=${t} onChange=${e} options=${[
      {
        v: "all",
        l: "Tout",
      },
      {
        v: "incidents",
        l: "Incidents",
      },
      {
        v: "tasks",
        l: "T\xE2ches",
      },
      {
        v: "handovers",
        l: "Passations",
      },
      {
        v: "readings",
        l: "Relev\xE9s",
      },
    ]} />
    ${
      s
        ? c.length
          ? c.map(
              (p) =>
                _`<div class="sec">${l(p.at)}</div><div class="card flush">${p.items.map((u) => {
                  let [f, T, h] = Lf[u.type];
                  return _`<div class="row"><div class="tile ${u.ok === !1 ? h : T}"><${N} n=${f} /></div>
        <div class="grow"><div class="t">${u.title}</div><div class="s">${u.sub} · ${z(u.at)}</div></div></div>`;
                })}</div>`,
            )
          : _`<div class="card empty" style="margin-top:14px">Rien sur cette période.</div>`
        : r
          ? _`<${ke} error=${r} reload=${o} />`
          : _`<${Re} />`
    }`;
}
var kr, If, Sd, Sf, yf, $f, Dr, Rf, Lf;
// ---- xd
((kr = (t) => `Service du ${t.name.toLowerCase()}`),
  (If = (t) => (t.member.post ? `Moi + ${t.member.post.split(",")[0]}` : "Moi")));
Sd = ["L", "M", "M", "J", "V", "S", "D"];
((Sf = {
  Client: ["Plat renvoy\xE9", "Client m\xE9content", "Attente trop longue", "Erreur de commande"],
  Cuisine: ["Produit manquant", "Mat\xE9riel en panne", "Retard en cuisine", "Br\xFBlure ou coupure"],
  Bar: ["Plus de gla\xE7ons", "F\xFBt vide", "Machine \xE0 caf\xE9 en panne", "Casse de verres"],
  Technique: ["Frigo hors temp\xE9rature", "Machine en panne", "Fuite d'eau", "Coupure \xE9lectrique"],
  Sécurité: ["Verre cass\xE9", "Sol glissant", "Client agressif", "Personne bless\xE9e"],
}),
  (yf = {
    Client: "var(--blue)",
    Cuisine: "var(--green)",
    Bar: "var(--brand)",
    Technique: "var(--ink)",
    Sécurité: "var(--red)",
  }));
$f = ["Technicien appel\xE9", "R\xE9par\xE9", "Produits jet\xE9s", "Client satisfait", "Remplac\xE9"];
Dr = ["Clients", "Stock", "Technique", "R\xE9servations", "Divers"];
Rf = ["RAS", "\xC0 commander : ", "Client \xE0 rappeler : ", "R\xE9parateur pr\xE9vu : "];
Lf = {
  incident: ["alert", "green", "redl"],
  handover: ["swap", "brand", "brand"],
  readings: ["thermo", "blue", "redl"],
  reception: ["box", "green", "redl"],
  tasks: ["tasks", "", "amber"],
};
function Pd() {
  let [t, e] = Q("temp"),
    {
      data: n,
      error: i,
      reload: s,
    } = Z("/hygiene", {
      poll: 3e4,
    }),
    [r, o] = te(),
    [c, l] = Q(null),
    [p, u] = Q(null),
    f = Ke(X.me);
  if (!n) return tt(n, i, s);
  let T = async () => {
    let h = await o(() =>
      W("/readings", {
        equipment_id: c.e.id,
        value: c.v,
      }),
    );
    h &&
      (me(
        h.out ? "Hors limites : incident urgent cr\xE9\xE9, manager pr\xE9venu" : "Relev\xE9 enregistr\xE9",
        h.out,
      ),
      l(null),
      s());
  };
  return _`
    <${q} title="Hygiène" kicker=${`HACCP \xB7 service du ${n.service.name.toLowerCase()}`}
      right=${["owner", "manager", "hr"].includes(X.me.member.role) && _`<a class="btn small" href="/print/haccp" target="_blank" rel="noopener"><${N} n="download" s=${18} />PDF</a>`} />
    <${Lt} value=${t} onChange=${e} options=${[
      {
        v: "temp",
        l: `Temp\xE9ratures ${n.done}/${n.equipment.length}`,
      },
      {
        v: "recep",
        l: "R\xE9ception",
      },
      {
        v: "clean",
        l: "Nettoyage",
      },
    ]} />
    ${
      t === "temp" &&
      _`
      <div class="card flush">${n.equipment.map((h) => {
        let b = h.reading;
        return _`<button class="row" style="width:100%;text-align:left;background:none;border-left:0;border-right:0;border-top:0;cursor:pointer" onClick=${() =>
          l({
            e: h,
            v: b?.value ?? h.last ?? Math.round((h.min + h.max) / 2),
          })}>
          <div class="tile ${b ? (b.out_of_range ? "red" : "green") : "dark"}"><${N} n="thermo" /></div>
          <div class="grow"><div class="t">${h.name}</div><div class="s">Entre ${Tn(h.min)} et ${Tn(h.max)}</div></div>
          ${b ? _`<div style="text-align:right"><b class=${b.out_of_range ? "red" : ""}>${Tn(b.value)}</b><div class="s">${b.name} · ${z(b.at)}</div></div>` : _`<span class="badge amber">À relever</span>`}
        </button>`;
      })}${!n.equipment.length && _`<div class="empty" style="padding:16px">Aucun équipement.</div>`}</div>
      ${
        f &&
        _`<button class="btn dashed block" onClick=${() =>
          u({
            name: "",
            min: 0,
            max: 4,
          })}><${N} n="plus" />Ajouter un équipement</button>`
      }`
    }
    ${
      t === "recep" &&
      _`
      <a class="btn brand block big" href="#/reception"><${N} n="box" />Nouvelle réception</a>
      <div class="sec">Aujourd'hui · ${n.receptions.length}</div>
      ${
        n.receptions.length
          ? _`<div class="card flush">${n.receptions.map(
              (h) => _`<div class="row">
        <div class="tile ${h.conform ? "green" : "red"}"><${N} n="box" /></div>
        <div class="grow"><div class="t">${h.supplier}</div><div class="s">${Tn(h.temp)}${h.lot ? ` \xB7 lot ${h.lot}` : ""} · ${h.name} · ${z(h.at)}</div></div>
        <span class="badge ${h.conform ? "green" : "red"}">${h.conform ? "Conforme" : "Refus\xE9e"}</span></div>`,
            )}</div>`
          : _`<div class="card empty">Aucune livraison enregistrée aujourd'hui.</div>`
      }`
    }
    ${
      t === "clean" &&
      _`
      ${
        n.cleaning.length
          ? _`<div class="card flush">${n.cleaning.map(
              (h) => _`<a class="row" href=${`#/checklist/${h.id}`}>
        <div class="tile ${h.done === h.total ? "green" : "dark"}"><${N} n="list" /></div>
        <div class="grow"><div class="t">${h.title}</div><div class="s">${h.done} / ${h.total} faits</div></div><${N} n="chev" /></a>`,
            )}</div>`
          : _`<div class="card empty">Pas de plan de nettoyage sur ce service.${f && _` <a class="link" href="#/modeles">Créer une checklist « Nettoyage »</a>`}</div>`
      }`
    }

    ${
      c &&
      _`<${bn} onClose=${() => l(null)}>
      <h3>${c.e.name}</h3><div class="s">Limites : ${Tn(c.e.min)} à ${Tn(c.e.max)}</div>
      <div class="stepper" style="margin:18px 0">
        <button aria-label="Moins 0,5 degré" onClick=${() =>
          l({
            ...c,
            v: Math.round((c.v - 0.5) * 10) / 10,
          })}>−</button>
        <div class="val ${c.v < c.e.min || c.v > c.e.max ? "red" : ""}">${String(c.v).replace(".", ",")}<small> °C</small></div>
        <button aria-label="Plus 0,5 degré" onClick=${() =>
          l({
            ...c,
            v: Math.round((c.v + 0.5) * 10) / 10,
          })}>+</button>
      </div>
      ${(c.v < c.e.min || c.v > c.e.max) && _`<div class="note red" style="margin-bottom:12px">Hors limites : un incident urgent sera créé et le manager prévenu.</div>`}
      <button class="btn brand block big" disabled=${r} onClick=${T}>Enregistrer le relevé</button>
      ${
        f &&
        _`<button class="btn block redo" style="margin-top:10px" onClick=${async () => {
          confirm("Retirer cet \xE9quipement ?") &&
            (await o(() =>
              Ce(`/equipment/${c.e.id}`, {
                method: "DELETE",
              }),
            )) &&
            (l(null), s());
        }}>Retirer l'équipement</button>`
      }
    <//>`
    }
    ${
      p &&
      _`<${bn} onClose=${() => u(null)}>
      <h3>Nouvel équipement</h3>
      <label class="lbl">Nom</label><input class="input" value=${p.name} placeholder="Frigo bar" onInput=${(
        h,
      ) =>
        u({
          ...p,
          name: h.target.value,
        })} />
      <div class="split"><div><label class="lbl">Min °C</label><input class="input" type="number" step="0.5" value=${p.min} onInput=${(
        h,
      ) =>
        u({
          ...p,
          min: h.target.value,
        })} /></div>
        <div><label class="lbl">Max °C</label><input class="input" type="number" step="0.5" value=${p.max} onInput=${(
          h,
        ) =>
          u({
            ...p,
            max: h.target.value,
          })} /></div></div>
      <button class="btn brand block" style="margin-top:16px" disabled=${r} onClick=${async () => {
        (await o(() => W("/equipment", p), "\xC9quipement ajout\xE9")) && (u(null), s());
      }}>Ajouter</button>
    <//>`
    }`;
}
function Fd() {
  let { data: t } = Z("/hygiene"),
    [e, n] = Q({
      supplier: "",
      temp: 3,
      lot: "",
      conform: !0,
      photo: null,
    }),
    [i, s] = te(),
    r = (o) => (c) =>
      n({
        ...e,
        [o]: c,
      });
  return _`<div class="app nonav" style="padding:0">
    <${q} close title="Réception marchandises" />
    <label class="lbl">Fournisseur</label>
    ${t?.suppliers?.length > 0 && _`<${et} scroll options=${t.suppliers} value=${e.supplier} onChange=${r("supplier")} />`}
    <input class="input" style="margin-top:8px" placeholder="Autre fournisseur" value=${e.supplier} onInput=${(o) => r("supplier")(o.target.value)} />
    <label class="lbl">Température à cœur</label>
    <div class="stepper"><button aria-label="Moins" onClick=${() => r("temp")(Math.round((e.temp - 0.5) * 10) / 10)}>−</button>
      <div class="val">${String(e.temp).replace(".", ",")}<small> °C</small></div>
      <button aria-label="Plus" onClick=${() => r("temp")(Math.round((e.temp + 0.5) * 10) / 10)}>+</button></div>
    <label class="lbl">N° de lot (facultatif)</label>
    <input class="input" value=${e.lot} onInput=${(o) => r("lot")(o.target.value)} />
    <label class="lbl">Conformité</label>
    <div class="split"><button class="btn ${e.conform ? "green" : ""}" onClick=${() => r("conform")(!0)}>Conforme</button>
      <button class="btn ${e.conform ? "" : "redfill"}" onClick=${() => r("conform")(!1)}>Refusée</button></div>
    <label class="lbl">Bon de livraison</label>
    <${Or} value=${e.photo} onChange=${r("photo")} label="Photo du bon" />
    <${Be}><button class="btn brand block big" disabled=${i || !e.supplier.trim()} onClick=${async () => {
      (await s(() => W("/receptions", e), "R\xE9ception enregistr\xE9e")) && he("/hygiene");
    }}>Enregistrer</button><//>
  </div>`;
}
function Ud() {
  let {
      data: t,
      error: e,
      reload: n,
    } = Z("/punches/pending", {
      poll: 2e4,
    }),
    [i, s] = te(),
    [r, o] = Q(null);
  if (!t) return tt(t, e, n);
  let c = async () => {
    let l = Dd(r.p.in_at, r.in);
    (await s(
      () =>
        W(`/punches/${r.p.id}/correct`, {
          in_at: l,
          out_at: Dd(r.p.in_at, r.out, l),
          break_min: Number(r.br),
          reason: r.reason,
        }),
      "Corrig\xE9 et valid\xE9",
    )) && (o(null), n());
  };
  return _`<div class="app nonav" style="padding:0">
    <${q} backTo="/" title="Dépointages à valider" sub=${`${t.length} en attente`} right=${_`<a class="link" href="#/heures">Heures</a>`} />
    ${!t.length && _`<div class="card empty">Tout est validé.</div>`}
    ${t.map(
      (l) => _`<div class="card">
      <div style="display:flex;gap:12px;align-items:center"><${at} name=${l.name} small />
        <div class="grow"><div class="t">${l.name}</div><div class="s">${l.post || ""} · ${Ue(l.in_at)}</div></div><b>${Xt(l.duration)}</b></div>
      <div class="s" style="margin:10px 0">${z(l.in_at)} → ${z(l.out_at)} · pause ${l.break_min} min · ${l.source}</div>
      <div style="display:flex;gap:8px;margin-bottom:10px">${[l.photo_in, l.photo_out].filter(Boolean).map((p) => _`<a href=${`/api/files/${p}`} target="_blank" rel="noopener"><img src=${`/api/files/${p}`} alt="Photo de pointage" style="width:64px;height:64px;object-fit:cover;border-radius:10px" /></a>`)}</div>
      <div class="split"><button class="btn small" onClick=${() =>
        o({
          p: l,
          in: kd(l.in_at),
          out: kd(l.out_at),
          br: l.break_min,
          reason: "",
        })}>Corriger</button>
        <button class="btn small green" disabled=${i} onClick=${async () => {
          (await s(() => W(`/punches/${l.id}/validate`))) && n();
        }}><${N} n="check" s=${18} />Valider</button></div>
    </div>`,
    )}
    ${
      t.length > 1 &&
      _`<${Be}><button class="btn dark block big" disabled=${i} onClick=${async () => {
        (await s(() => W("/punches/validate-all"), "Tout est valid\xE9")) && n();
      }}>Tout valider (${t.length})</button><//>`
    }
    ${
      r &&
      _`<${bn} onClose=${() => o(null)}>
      <h3>Corriger · ${r.p.name}</h3>
      <div class="split"><div><label class="lbl">Arrivée</label><input class="input" type="time" value=${r.in} onInput=${(
        l,
      ) =>
        o({
          ...r,
          in: l.target.value,
        })} /></div>
        <div><label class="lbl">Départ</label><input class="input" type="time" value=${r.out} onInput=${(l) =>
          o({
            ...r,
            out: l.target.value,
          })} /></div></div>
      <label class="lbl">Pause (minutes)</label><input class="input" type="number" min="0" value=${r.br} onInput=${(
        l,
      ) =>
        o({
          ...r,
          br: l.target.value,
        })} />
      <label class="lbl">Motif (obligatoire, tracé)</label>
      <${et} options=${["Pause", "Oubli de pointage", "D\xE9part anticip\xE9"]} value=${r.reason} onChange=${(
        l,
      ) =>
        o({
          ...r,
          reason: l,
        })} />
      <input class="input" style="margin-top:8px" placeholder="Autre motif" value=${r.reason} onInput=${(l) =>
        o({
          ...r,
          reason: l.target.value,
        })} />
      <button class="btn brand block" style="margin-top:16px" disabled=${i || !r.reason.trim()} onClick=${c}>Corriger et valider</button>
    <//>`
    }
  </div>`;
}
function Bd() {
  let [t, e] = Q(Vt(Date.now() - 5184e5)),
    [n, i] = Q(Vt()),
    s = `from=${t}&to=${n}`,
    { data: r, error: o, reload: c } = Z(`/punches?${s}`),
    l = {};
  for (let p of r || []) (l[p.name] ||= []).push(p);
  return _`
    <${q} title="Heures validées" kicker="Pointage" backTo="/menu" />
    <div class="split"><div><label class="lbl">Du</label><input class="input" type="date" value=${t} onInput=${(p) => e(p.target.value)} /></div>
      <div><label class="lbl">Au</label><input class="input" type="date" value=${n} onInput=${(p) => i(p.target.value)} /></div></div>
    <div class="split" style="margin:14px 0">
      <a class="btn small" href=${`/api/punches/export.csv?${s}`}><${N} n="download" s=${18} />CSV</a>
      <a class="btn small" href=${`/print/hours?${s}`} target="_blank" rel="noopener"><${N} n="file" s=${18} />PDF</a></div>
    ${
      r
        ? r.length
          ? Object.entries(l).map(
              ([p, u]) => _`<div class="card flush">
      <div class="row"><${at} name=${p} small /><div class="grow"><div class="t">${p}</div><div class="s">${u[0].post || ""}</div></div>
        <b>${Xt(u.reduce((f, T) => f + T.duration, 0))}</b></div>
      ${u.map(
        (
          f,
        ) => _`<div class="row"><div class="grow"><div class="s">${Ue(f.in_at)} · ${z(f.in_at)} → ${z(f.out_at)} · pause ${f.break_min} min</div>
        ${f.corrections.map((T) => _`<div class="s brand">Corrigé : ${T.reason} (${T.by})</div>`)}</div><span>${Xt(f.duration)}</span></div>`,
      )}
    </div>`,
            )
          : _`<div class="card empty">Aucune heure validée sur la période.</div>`
        : tt(r, o, c)
    }`;
}
function Qd() {
  let t = X.me,
    {
      data: e,
      error: n,
      reload: i,
    } = Z("/team", {
      poll: 3e4,
    }),
    [s, r] = Q(Ke(t) && vo().get("inviter") ? { role: "employee", post: (t.est.settings.posts || ["Salle"])[0] } : null),
    [pays, setPays] = Q(defaultCountry),
    [o, c] = Q(null),
    [l, p] = te(),
    u = t.est.settings.posts || ["Bar", "Salle", "Cuisine", "Plonge"],
    f = t.member.role === "owner",
    T = Ke(t),
    { data: ov } = Z(T && Gn(t) ? "/overtime" : null),
    ovOf = Object.fromEntries((ov?.rows || []).map((y) => [y.member_id, y]));
  if (!e) return tt(e, n, i);
  let h = f ? ["employee", "extra", "manager", "hr", "owner"] : ["employee", "extra"],
    b = async (y) => {
      let G = await p(
        () =>
          W("/team/invite", {
            role: s.role,
            post: s.post,
            ...(y ? (y.includes("@") ? { email: y } : { phone: y }) : {}),
          }),
        y ? "Invitation envoy\xE9e" : null,
      );
      G &&
        r({
          ...s,
          ...G,
        });
    },
    g = async () => {
      let y = {
        post: o.post,
        role: o.role,
        favorite: o.favorite,
        weekly_hours: o.role === "extra" || o.weekly_hours === "" || o.weekly_hours == null ? null : Number(o.weekly_hours),
      };
      if (o.pin) {
        if (!/^\d{4}$/.test(o.pin)) return me("Le PIN fait 4 chiffres", !0);
        y.pin = o.pin;
      }
      (await p(
        () =>
          Ce(`/team/${o.id}`, {
            method: "PATCH",
            body: y,
          }),
        "Enregistr\xE9",
      )) && (c(null), i());
    },
    $ = e.filter((y) => y.active);
  return _`
    <${q} title="Équipe" backTo="/menu" sub=${`Pr\xE9sents : ${$.filter((y) => y.status !== "off").length} sur ${$.length}`}
      right=${
        T &&
        _`<button class="iconbtn dark" aria-label="Inviter" onClick=${() =>
          r({
            role: "employee",
            post: u[0],
          })}><${N} n="userplus" /></button>`
      } />
    <div class="card flush">${e.map(
      (
        y,
      ) => _`<button class="row" style="width:100%;text-align:left;background:none;border-left:0;border-right:0;border-top:0;cursor:pointer;${y.active ? "" : "opacity:.5"}"
      onClick=${() =>
        T &&
        c({
          ...y,
          pin: "",
          favorite: !!y.favorite,
          weekly_hours: y.weekly_hours ?? "",
        })}>
      <${at} name=${y.name} small grey=${y.status === "off"} />
      <div class="grow"><div class="t">${y.name || y.phone}${y.favorite ? " \u2605" : ""}</div><div class="s">${ht[y.role]}${y.post ? ` \xB7 ${y.post}` : ""}${y.has_pin ? "" : " \xB7 sans PIN"}${y.active ? "" : " \xB7 retir\xE9"}</div></div>
      <span style="display:flex;flex-direction:column;gap:4px;align-items:flex-end"><span class="badge ${Pr[y.status][0]}">${Pr[y.status][1]}</span><${OtBadge} row=${ovOf[y.id]} short /></span></button>`,
    )}</div>

    ${
      s &&
      _`<${bn} onClose=${() => r(null)}>
      <h3>Inviter dans l'équipe</h3>
      <label class="lbl">Rôle</label><${et} options=${h.map((y) => ({
        v: y,
        l: ht[y],
      }))} value=${s.role} onChange=${(y) =>
        r({
          role: y,
          post: s.post,
        })} />
      <label class="lbl">Poste</label><${et} options=${u} value=${s.post} onChange=${(y) =>
        r({
          role: s.role,
          post: y,
        })} />
      ${
        s.link
          ? _`<div style="display:flex;gap:14px;align-items:center;margin-top:16px"><div class="qr" dangerouslySetInnerHTML=${{
              __html: s.qr,
            }}></div>
          <div class="s">Faites scanner ce QR code, ou partagez le lien.</div></div>
        <button class="btn block" style="margin-top:12px" onClick=${() =>
          navigator.share
            ? navigator
                .share({
                  title: "Rushly",
                  url: s.link,
                })
                .catch(() => {})
            : navigator.clipboard
                .writeText(s.link)
                .then(() => me("Lien copi\xE9"))}><${N} n="copy" s=${18} />Partager le lien</button>
        ${
          t.login === "email"
            ? _`<label class="lbl">Ou par e-mail</label><input class="input" type="email" aria-label="Adresse e-mail" placeholder="prenom@exemple.ch" value=${s.phone || ""} onInput=${(y) => r({ ...s, phone: y.target.value })} />
          <button class="btn dark block" style="margin-top:8px" disabled=${l || !emailOk(s.phone || "")} onClick=${() => b(cleanEmail(s.phone))}><${N} n="send" s=${18} />Envoyer l'invitation</button>`
            : _`<label class="lbl">Ou par SMS</label>
        <${PhoneInput} value=${s.phone || ""} onChange=${(y) => r({ ...s, phone: y })} country=${pays} onCountry=${setPays} />
          <button class="btn dark block" style="margin-top:8px" disabled=${l || !phoneOk(fullPhone(pays, s.phone || ""))} onClick=${() => b(fullPhone(pays, s.phone))}><${N} n="send" s=${18} />Envoyer l'invitation</button>`
        }`
          : _`<button class="btn brand block" style="margin-top:16px" disabled=${l} onClick=${() => b()}>Créer le lien d'invitation</button>`
      }
    <//>`
    }

    ${
      o &&
      _`<${bn} onClose=${() => c(null)}>
      <h3>${o.name}</h3><div class="s">${o.phone}</div>
      ${
        f &&
        o.id !== t.member.id &&
        _`<label class="lbl">Rôle</label><${et} options=${h.map((y) => ({
          v: y,
          l: ht[y],
        }))} value=${o.role} onChange=${(y) =>
          c({
            ...o,
            role: y,
          })} />`
      }
      <label class="lbl">Poste</label><${et} options=${["", ...u].map((y) => ({
        v: y,
        l: y || "Aucun",
      }))} value=${o.post} onChange=${(y) =>
        c({
          ...o,
          post: y,
        })} />
      ${
        o.role !== "extra" &&
        _`<label class="lbl">Contrat (heures par semaine)</label>
      <input class="input" type="number" min="0" max="60" step="0.5" placeholder=${`${t.est.settings.contract_hours ?? 35} (par d\xE9faut)`} value=${o.weekly_hours} onInput=${(y) =>
        c({
          ...o,
          weekly_hours: y.target.value,
        })} />
      ${ovOf[o.id] && _`<div class="s" style="margin-top:6px">Ce mois : ${Xt(ovOf[o.id].worked_ms)} travaillées · <${OtBadge} row=${ovOf[o.id]} /></div>`}`
      }
      <label class="lbl">Nouveau code PIN (tablette)</label>
      <input class="input" inputmode="numeric" maxlength="4" placeholder=${o.has_pin ? "\u2022\u2022\u2022\u2022 (inchang\xE9)" : "4 chiffres"} value=${o.pin} onInput=${(
        y,
      ) =>
        c({
          ...o,
          pin: y.target.value.replace(/\D/g, ""),
        })} />
      ${
        o.role === "extra" &&
        _`<label class="switch" style="padding:14px 0"><span>Extra favori (prévenu en premier)</span><input type="checkbox" checked=${o.favorite} onChange=${(
          y,
        ) =>
          c({
            ...o,
            favorite: y.target.checked,
          })} /></label>`
      }
      <button class="btn brand block" style="margin-top:16px" disabled=${l} onClick=${g}>Enregistrer</button>
      ${
        o.role !== "owner" &&
        _`<button class="btn block redo" style="margin-top:10px" disabled=${l} onClick=${async () => {
          (o.active && !confirm(`Retirer ${o.name} de l'\xE9quipe ? Son historique est conserv\xE9.`)) ||
            ((await p(() =>
              Ce(`/team/${o.id}`, {
                method: "PATCH",
                body: {
                  active: !o.active,
                },
              }),
            )) &&
              (c(null), i()));
        }}>${o.active ? "Retirer de l'\xE9quipe" : "R\xE9int\xE9grer dans l'\xE9quipe"}</button>`
      }
    <//>`
    }`;
}
async function Af() {
  try {
    let t = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: 480,
        },
      }),
      e = document.createElement("video");
    ((e.srcObject = t),
      (e.muted = !0),
      (e.playsInline = !0),
      await e.play(),
      await new Promise((i) => setTimeout(i, 400)));
    let n = document.createElement("canvas");
    return (
      (n.width = e.videoWidth),
      (n.height = e.videoHeight),
      n.getContext("2d").drawImage(e, 0, 0),
      t.getTracks().forEach((i) => i.stop()),
      n.toDataURL("image/jpeg", 0.7)
    );
  } catch {
    return;
  }
}
function So() {
  let { data: t, reload: e } = Z("/tablet/board", {
      poll: 15e3,
    }),
    [n, i] = Q(Date.now()),
    [s, r] = Q(null),
    [o, c] = Q(""),
    [l, p] = Q(!1),
    [u, f] = te(),
    T = X.me.est;
  ge(() => {
    let A = setInterval(() => i(Date.now()), 1e4);
    return () => clearInterval(A);
  }, []);
  let h = () => {
    (r(null), c(""));
  };
  ge(() => {
    if (!s) return;
    let A = setTimeout(h, 45e3);
    return () => clearTimeout(A);
  }, [s, o]);
  let b = (A) => c((ne) => (A === "<" ? ne.slice(0, -1) : ne.length < 4 ? ne + A : ne)),
    g = async (A) => {
      let ne = A === "break" ? void 0 : await Af(),
        Qe = await f(() =>
          W("/punch", {
            member_id: s.id,
            pin: o,
            action: A,
            photo: ne,
          }),
        );
      Qe ? (me(Qe.message), h(), e()) : c("");
    },
    $ = async (A) => {
      let ne = await f(() =>
        W("/tablet/actor", {
          member_id: s.id,
          pin: o,
        }),
      );
      if (!ne) return c("");
      (_t({
        actor: {
          token: ne.actor,
          name: s.name,
          until: Date.now() + 5 * 6e4,
        },
      }),
        h(),
        he(A));
    },
    y = async () => {
      (await f(() =>
        W("/tablet/exit", {
          member_id: s.id,
          pin: o,
        }),
      ))
        ? (_t({
            actor: null,
          }),
          (location.hash = "#/"),
          location.reload())
        : c("");
    },
    G = (t || []).filter((A) => !l || ["owner", "manager"].includes(A.role)),
    ce = new Date(n);
  return _`<div class="tablet" style="padding:24px">
    <div>
      <div class="kicker">${T.name} · ${Yt(n)}</div>
      <div class="clock">${String(ce.getHours()).padStart(2, "0")}:${String(ce.getMinutes()).padStart(2, "0")}</div>
      <div class="s" style="margin-bottom:18px">${l ? "Un manager tape son code pour quitter le mode tablette" : "Touchez votre nom puis tapez votre code"}</div>
      ${G.map(
        (A) => _`<button class="person ${s?.id === A.id ? "on" : ""}" onClick=${() => {
          (r(A), c(""));
        }}>
        <${at} name=${A.name} small grey=${A.status === "off"} />
        <div class="grow"><div class="t">${A.name}</div><div class="s">${A.post || ht[A.role]}</div></div>
        <span class="badge ${Pr[A.status][0]}">${A.status === "off" ? "Absent" : `${Pr[A.status][1]} \xB7 ${z(A.since)}`}</span></button>`,
      )}
      <button class="link" style="margin-top:12px;background:none;border:0;cursor:pointer" onClick=${() => {
        (p(!l), h());
      }}>${l ? "Annuler" : "Quitter le mode tablette"}</button>
    </div>
    <div class="card" style="align-self:start">
      ${
        s
          ? _`
        <h3 style="text-align:center">${s.name}</h3>
        <div class="pins" aria-label=${`${o.length} chiffres saisis`}>${[0, 1, 2, 3].map((A) => _`<i class=${A < o.length ? "on" : ""}></i>`)}</div>
        ${
          o.length < 4
            ? _`<div class="pad">${["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "<"].map(
                (A) => _`<button class=${A === "C" || A === "<" ? "txt" : ""}
            aria-label=${A === "<" ? "Effacer" : A === "C" ? "Annuler" : A} onClick=${() => (A === "C" ? h() : b(A))}>${A === "<" ? "\u232B" : A === "C" ? "Annuler" : A}</button>`,
              )}</div>`
            : l
              ? _`<button class="btn dark block big" disabled=${u} onClick=${y}>Quitter le mode tablette</button>`
              : _`<div style="display:grid;gap:10px">
          ${s.status === "off" && _`<button class="btn green block big" disabled=${u} onClick=${() => g("in")}>Arrivée</button>`}
          ${
            s.status !== "off" &&
            _`<button class="btn block big" disabled=${u} onClick=${() => g("break")}>${s.status === "pause" ? "Fin de pause" : "Pause"}</button>
            <button class="btn dark block big" disabled=${u} onClick=${() => g("out")}>Départ</button>`
          }
          <div class="split"><button class="btn" disabled=${u} onClick=${() => $("/taches")}><${N} n="tasks" />Tâches</button>
            <button class="btn brand" disabled=${u} onClick=${() => $("/signaler")}><${N} n="alert" />Signaler</button></div>
          <button class="btn small" onClick=${h}>Annuler</button></div>`
        }`
          : _`<div class="empty" style="padding:40px 0"><${N} n="tablet" s=${40} /><p>Choisissez votre nom</p></div>`
      }
    </div>
  </div>`;
}
function yo() {
  let {
      data: t,
      error: e,
      reload: n,
    } = Z("/extras", {
      poll: 3e4,
    }),
    i = Ke(X.me);
  if (!t) return tt(t, e, n);
  let s = t.pool.flatMap((r) =>
    r.docs.expiring.map((o) => ({
      ...o,
      name: r.name,
      id: r.id,
    })),
  );
  return _`
    <${q} title="Extras" sub=${`${t.pool.length} dans le vivier \xB7 ${t.favorites} favori${t.favorites > 1 ? "s" : ""}`}
      right=${i && _`<a class="iconbtn" href="#/messages" aria-label="Messages"><${N} n="msg" /></a>`} />
    ${i && _`<a class="btn brand block big" style="margin-bottom:12px" href="#/extras/dispo"><${N} n="send" />Qui est dispo ?</a>`}
    ${
      s.length > 0 &&
      _`<div class="card amberbg">${s.map(
        (
          r,
        ) => _`<a href=${`#/extras/${r.id}`} class="t" style="display:flex;gap:8px;align-items:center;text-decoration:none;margin:4px 0;font-size:15px">
      <${N} n="excl" /> ${r.type} de ${r.name} expire le ${Ue(Hn(r.expires))}</a>`,
      )}</div>`
    }
    ${
      t.requests.length > 0 &&
      _`<div class="sec">Demandes en cours</div><div class="card flush">${t.requests.map(
        (r) => _`<a class="row" href=${`#/extras/demande/${r.id}`}>
      <div class="tile ${r.status === "pourvue" ? "green" : "brand"}"><${N} n="calendar" /></div>
      <div class="grow"><div class="t">${Fr(r)}</div><div class="s">${r.confirmed.length}/${r.count} confirmé${r.count > 1 ? "s" : ""}${r.confirmed.length ? ` \xB7 ${r.confirmed.map((o) => o.name).join(", ")}` : ""}${r.pending ? ` \xB7 ${r.pending} \xE0 confirmer` : ""}${r.waitlist ? ` \xB7 ${r.waitlist} en attente` : ""}${r.mode === "favorites" ? " \xB7 favoris d'abord" : ""}</div></div>
      <${N} n="chev" /></a>`,
      )}</div>`
    }
    <div class="sec">Vivier</div>
    ${
      t.pool.length
        ? _`<div class="card flush">${t.pool.map(
            (r) => _`<a class="row" href=${`#/extras/${r.id}`}>
      <${at} name=${r.name} small />
      <div class="grow"><div class="t">${r.name}${r.favorite ? " \u2605" : ""}</div><div class="s">${r.post || "Extra"} · ${r.missions} mission${r.missions > 1 ? "s" : ""}</div></div>
      ${Hd(r.docs)}</a>`,
          )}</div>`
        : _`<div class="card empty">Aucun extra. Invitez-en depuis Équipe avec le rôle « Extra ».${i && _` <a class="link" href="#/equipe">Inviter</a>`}</div>`
    }`;
}
function Wd() {
  let t = X.me.est.settings.posts || ["Bar", "Salle", "Cuisine", "Plonge"],
    [e, n] = Q({
      date: Vt(),
      start: "19:00",
      end: "23:30",
      post: t[0],
      count: 1,
      note: "",
      mode: "favorites",
    }),
    [i, s] = te(),
    r = (c) => (l) =>
      n({
        ...e,
        [c]: l,
      }),
    o = X.me.est.settings.favorites_delay_min;
  return _`<div class="app nonav" style="padding:0">
    <${q} close backTo="/extras" title="Qui est dispo ?" />
    <label class="lbl">Quand ?</label>
    <input class="input" type="date" min=${Vt()} value=${e.date} onInput=${(c) => r("date")(c.target.value)} />
    <div class="split" style="margin-top:8px"><input class="input" type="time" aria-label="Début" value=${e.start} onInput=${(c) => r("start")(c.target.value)} />
      <input class="input" type="time" aria-label="Fin" value=${e.end} onInput=${(c) => r("end")(c.target.value)} /></div>
    <label class="lbl">Poste</label><${et} options=${t} value=${e.post} onChange=${r("post")} />
    <label class="lbl">Combien ?</label>
    <div class="stepper"><button aria-label="Moins" onClick=${() => r("count")(Math.max(1, e.count - 1))}>−</button><div class="val">${e.count}</div><button aria-label="Plus" onClick=${() => r("count")(e.count + 1)}>+</button></div>
    <label class="lbl">Tarif ou note (facultatif)</label>
    <input class="input" placeholder="15 €/h, tenue noire…" value=${e.note} onInput=${(c) => r("note")(c.target.value)} />
    <label class="lbl">Envoyer à</label>
    <button class="radio ${e.mode === "favorites" ? "on" : ""}" onClick=${() => r("mode")("favorites")}><i></i><div><b>Favoris d'abord</b><div class="s">Tout le vivier après ${o} min sans réponse</div></div></button>
    <button class="radio ${e.mode === "all" ? "on" : ""}" onClick=${() => r("mode")("all")}><i></i><div><b>Tout le vivier</b><div class="s">Le premier « Oui » prend la place</div></div></button>
    <${Be}><button class="btn brand block big" disabled=${i} onClick=${async () => {
      let c = await s(() => W("/dispo", e));
      c &&
        (me(`Demande envoy\xE9e \xE0 ${c.sent} extra${c.sent > 1 ? "s" : ""}`),
        he(`/extras/demande/${c.id}`));
    }}><${N} n="send" />Envoyer la demande</button><//>
  </div>`;
}
function Gd({ id: t }) {
  let {
      data: e,
      error: n,
      reload: i,
    } = Z(`/dispo/${t}`, {
      poll: 15e3,
    }),
    [s, r] = te();
  if (!e) return tt(e, n, i);
  let o = e.responses.filter((c) => c.status === "confirmed").length;
  return _`<div class="app nonav" style="padding:0">
    <${q} backTo="/extras" title=${Fr(e)} sub=${`${o}/${e.count} confirm\xE9${e.count > 1 ? "s" : ""} \xB7 ${e.status}`} />
    ${e.note && _`<div class="note">${e.note}</div>`}
    ${
      e.responses.length
        ? _`<div class="card flush">${e.responses.map(
            (c) => _`<div class="row">
      <${at} name=${c.name} small grey=${c.answer === "no"} />
      <div class="grow"><div class="t">${c.name}</div><div class="s">${c.answer === "yes" ? "Oui" : "Non"} · ${jt(c.at)}</div></div>
      ${
        ["pending", "waitlist"].includes(c.status) && o < e.count && e.status !== "annul\xE9e"
          ? _`<button class="btn small green" disabled=${s} onClick=${async () => {
              (await r(
                () =>
                  W(`/dispo/${e.id}/confirm`, {
                    response_id: c.id,
                  }),
                "Mission confirm\xE9e",
              )) && i();
            }}>Confirmer</button>`
          : _`<span class="badge ${Md[c.status][0]}">${Md[c.status][1]}</span>`
      }</div>`,
          )}</div>`
        : _`<div class="card empty">Pas encore de réponse. Les extras ont reçu une notification.</div>`
    }
    ${
      e.status !== "annul\xE9e" &&
      _`<button class="btn block redo" style="margin-top:16px" disabled=${s} onClick=${async () => {
        confirm("Annuler cette demande ? Les extras concern\xE9s seront pr\xE9venus.") &&
          (await r(() => W(`/dispo/${e.id}/cancel`), "Demande annul\xE9e")) &&
          he("/extras");
      }}>Annuler la demande</button>`
    }
  </div>`;
}
function jd({ id: t }) {
  let { data: e, error: n, reload: i } = Z(`/extras/${t}`),
    [s, r] = te(),
    o = Ke(X.me);
  return e
    ? _`<div class="app nonav" style="padding:0">
    <${q} backTo="/extras" title=${e.name} sub=${`${e.post || "Extra"} \xB7 ${e.phone}`}
      right=${o && _`<a class="iconbtn" href=${`#/messages/${e.id}`} aria-label="Écrire"><${N} n="msg" /></a>`} />
    ${
      o &&
      _`<label class="card switch" style="border-bottom:1px solid var(--line)"><span><b>Favori</b><div class="s">Prévenu en premier</div></span>
      <input type="checkbox" checked=${e.favorite} onChange=${async (c) => {
        (await r(() =>
          Ce(`/team/${e.id}`, {
            method: "PATCH",
            body: {
              favorite: c.target.checked,
            },
          }),
        )) && i();
      }} /></label>`
    }
    <div class="sec">Dossier · ${e.docs.count}/${e.docs.total} ${Hd(e.docs)}</div>
    ${e.docs.missing.length > 0 && _`<div class="note">Manquant : ${e.docs.missing.join(", ")}</div>`}
    ${
      e.can_files
        ? _`${
            e.docs.docs.length > 0 &&
            _`<div class="card flush">${e.docs.docs.map(
              (c) => _`<a class="row" href=${`/api/files/${c.file_id}`} target="_blank" rel="noopener">
        <div class="tile dark"><${N} n="file" /></div><div class="grow"><div class="t">${c.label}</div><div class="s">Déposé ${Ue(c.uploaded_at)}${c.expires ? ` \xB7 expire le ${Ue(Hn(c.expires))}` : ""}</div></div><${N} n="chev" /></a>`,
            )}</div>
        <a class="btn block" href=${`/api/extras/${e.id}/zip`}><${N} n="download" />Télécharger le dossier (ZIP)</a>`
          }`
        : _`<div class="s">Les pièces du dossier sont visibles par la direction et la RH uniquement.</div>`
    }
    ${o && !e.docs.complete && _`<button class="btn block" style="margin-top:10px" disabled=${s} onClick=${() => r(() => W(`/extras/${e.id}/remind`), "Relance envoy\xE9e")}><${N} n="bell" />Relancer pour compléter</button>`}
    <div class="sec">Missions · ${e.missions.length}</div>
    ${
      e.missions.length
        ? _`<div class="card flush">${e.missions.map(
            (c) => _`<div class="row"><div class="grow"><div class="t">${Fr(c)}</div>
      <div class="s">${c.status === "annul\xE9e" ? "Annul\xE9e" : c.punches.map((l) => `${z(l.in_at)} \u2192 ${l.out_at ? z(l.out_at) : "\u2026"}${l.out_at ? ` \xB7 ${Xt(l.out_at - l.in_at - l.break_min * 6e4)}` : ""}`).join(", ") || "Pas de pointage"}</div></div></div>`,
          )}</div>`
        : _`<div class="card empty">Aucune mission pour l'instant.</div>`
    }
  </div>`
    : tt(e, n, i);
}
function Yd() {
  let {
    data: t,
    error: e,
    reload: n,
  } = Z("/messages", {
    poll: 3e4,
  });
  return t
    ? _`<div class="app nonav" style="padding:0">
    <${q} backTo="/extras" title="Messages extras" />
    <div class="card flush">${t.map(
      (i) => _`<a class="row" href=${`#/messages/${i.thread}`}>
      ${i.thread === "pool" ? _`<div class="tile brand"><${N} n="users" /></div>` : _`<${at} name=${i.name} small />`}
      <div class="grow"><div class="t">${i.name}</div><div class="s">${i.last ? `${i.last.text.slice(0, 60)} \xB7 ${jt(i.last.at)}` : "Aucun message"}</div></div><${N} n="chev" /></a>`,
    )}</div>
  </div>`
    : tt(t, e, n);
}
function Vd({ thread: t }) {
  let e = X.me,
    {
      data: n,
      error: i,
      reload: s,
    } = Z(`/messages/${t}`, {
      poll: 8e3,
    }),
    [r, o] = Q(""),
    [c, l] = te(),
    p = _n();
  ge(
    () =>
      p.current?.scrollIntoView({
        block: "nearest",
      }),
    [n?.length],
  );
  let u = t !== "pool" || Ke(e),
    f = async (T) => {
      (T.preventDefault(),
        r.trim() &&
          (await l(() =>
            W(`/messages/${t}`, {
              text: r,
            }),
          )) &&
          (o(""), s()));
    };
  return _`<div class="app nonav" style="padding:0">
    <${q} backTo=${e.member.role === "extra" ? "/demandes" : "/messages"} title=${t === "pool" ? "Annonces du vivier" : e.member.role === "extra" ? e.est.name : "Conversation"} />
    ${n ? (n.length ? n.map((T) => _`<div class="msg ${T.from_id === e.member.id ? "me" : ""}">${T.from_id !== e.member.id && _`<div class="s"><b>${T.name}</b></div>`}${T.text}<div class="s">${jt(T.at)}</div></div>`) : _`<div class="card empty">Aucun message.</div>`) : tt(n, i, s)}
    <div ref=${p} style="scroll-margin-bottom:110px"></div>
    ${
      u &&
      _`<${Be}><form style="display:flex;gap:8px" onSubmit=${f}>
      <input class="input" aria-label="Message" placeholder=${t === "pool" ? "Annonce \xE0 tout le vivier\u2026" : "Votre message\u2026"} value=${r} maxlength="500" onInput=${(T) => o(T.target.value)} />
      <button class="btn dark" disabled=${c || !r.trim()} aria-label="Envoyer"><${N} n="send" /></button></form><//>`
    }
  </div>`;
}
function $o() {
  let {
      data: t,
      error: e,
      reload: n,
    } = Z("/extra/home", {
      poll: 2e4,
    }),
    [i, s] = te();
  if (!t) return tt(t, e, n);
  let r = async (c, l) => {
      let p = await s(() =>
        W(`/dispo/${c.id}/answer`, {
          answer: l,
        }),
      );
      p &&
        (me(
          {
            confirmed: "Mission confirm\xE9e !",
            pending: "R\xE9ponse envoy\xE9e, en attente de confirmation",
            waitlist: "Poste pris : vous \xEAtes en liste d'attente",
            declined: "R\xE9ponse envoy\xE9e",
          }[p.status],
        ),
        n());
    },
    o = t.block_incomplete && !t.docs.complete;
  return _`
    <${q} title="Demandes" backTo=${inShift(X.me) ? "/moi" : void 0} kicker=${t.est.name} right=${_`<a class="iconbtn" href=${`#/messages/${X.me.member.id}`} aria-label="Écrire au manager"><${N} n="msg" /></a>`} />
    <${ShiftClosed} punched=${t.punched} />
    <${StartCard} />
    ${
      !t.docs.complete &&
      _`<a class="card amberbg" href="#/documents" style="display:flex;gap:12px;align-items:center;text-decoration:none">
      <${N} n="file" /><div class="grow"><b>Dossier incomplet · ${t.docs.count}/${t.docs.total}</b><div class="s">${o ? "Compl\xE9tez-le pour pouvoir accepter des missions" : `Manquant : ${t.docs.missing.join(", ")}`}</div></div><${N} n="chev" /></a>`
    }
    ${
      t.requests.length
        ? t.requests.map(
            (c) => _`<div class="card">
      <div class="kicker">${c.post}${c.count > 1 ? ` \xB7 ${c.count} places` : ""}</div>
      <h3 style="margin:4px 0">${Wn(Yt(Hn(c.date)))}</h3>
      <div class="s">${c.start} – ${c.end}${t.est.address ? ` \xB7 ${t.est.address}` : ""}</div>
      ${c.note && _`<div class="note" style="margin-top:10px">${c.note}</div>`}
      <div style="margin-top:14px">${
        c.my === "pending"
          ? _`<span class="badge amber">En attente de confirmation</span>`
          : c.my === "waitlist"
            ? _`<span class="badge">Liste d'attente</span>`
            : c.status === "pourvue"
              ? _`<span class="badge">Poste pourvu</span>`
              : _`<div class="split"><button class="btn" disabled=${i} onClick=${() => r(c, "no")}>Non</button>
          <button class="btn green" disabled=${i || o} onClick=${() => r(c, "yes")}>Oui, je suis dispo</button></div>`
      }
      ${
        ["pending", "waitlist"].includes(c.my) &&
        _`<button class="link" style="background:none;border:0;margin-left:10px;cursor:pointer" onClick=${async () => {
          confirm("Retirer votre r\xE9ponse ?") && (await s(() => W(`/dispo/${c.id}/withdraw`))) && n();
        }}>Retirer</button>`
      }</div>
    </div>`,
          )
        : _`<div class="card empty">Aucune demande pour l'instant. Vous recevrez une notification dès qu'on a besoin de vous.</div>`
    }
    <a class="row card" href="#/messages/pool" style="margin-top:12px"><div class="tile brand"><${N} n="users" /></div><div class="grow"><div class="t">Annonces de l'établissement</div></div><${N} n="chev" /></a>`;
}
function Xd() {
  let { data: t, error: e, reload: n } = Z("/extra/missions"),
    [i, s] = te();
  if (!t) return tt(t, e, n);
  let r = Vt(),
    o = t.filter((p) => p.date >= r).reverse(),
    c = t.filter((p) => p.date < r),
    l = (p, u) => _`<div class="row"><div class="tile ${u ? "brand" : "dark"}"><${N} n="calendar" /></div>
    <div class="grow"><div class="t">${Fr(p)}</div><div class="s">${p.punches.length ? p.punches.map((f) => `${z(f.in_at)} \u2192 ${f.out_at ? z(f.out_at) : "\u2026"}${f.out_at ? ` \xB7 ${Xt(f.out_at - f.in_at - f.break_min * 6e4)}${f.status === "validated" ? " \xB7 valid\xE9" : ""}` : ""}`).join(", ") : u ? "Confirm\xE9e" : "Pas de pointage"}</div></div>
    ${
      u &&
      !p.punches.length &&
      _`<button class="btn small" disabled=${i} onClick=${async () => {
        confirm("Vous d\xE9sister de cette mission ? Le manager sera pr\xE9venu.") &&
          (await s(() => W(`/dispo/${p.id}/withdraw`), "D\xE9sistement envoy\xE9")) &&
          n();
      }}>Se désister</button>`
    }</div>`;
  return _`
    <${q} title="Missions" />
    <div class="sec">À venir · ${o.length}</div>
    ${o.length ? _`<div class="card flush">${o.map((p) => l(p, !0))}</div>` : _`<div class="card empty">Aucune mission à venir.</div>`}
    <div class="sec">Historique · ${c.length}</div>
    ${c.length ? _`<div class="card flush">${c.map((p) => l(p, !1))}</div>` : _`<div class="card empty">Pas encore de mission.</div>`}`;
}
function Kd() {
  let { data: t, error: e, reload: n } = Z("/me/documents"),
    [i, s] = te(),
    [r, o] = Q(null);
  if (!t) return tt(t, e, n);
  let c = (u) => ["identite", "sejour"].includes(u),
    l = async (u, f) => {
      let T = await $i({
        accept: "image/*,application/pdf",
        camera: !1,
      });
      T &&
        (await s(
          () =>
            W("/me/documents", {
              type: u,
              expires: f,
              dataUrl: T.dataUrl,
              name: T.name,
            }),
          "Document enregistr\xE9",
        )) &&
        (o(null), n());
    },
    p = Object.entries(t.types).filter(([u]) => u !== "sejour" || !t.sejour_na);
  return _`
    <${q} title="Mon dossier" sub=${t.complete ? "Complet \xB7 r\xE9utilis\xE9 pour chaque mission" : `${t.count}/${t.total} \xB7 manquant : ${t.missing.join(", ")}`} />
    <div class="card flush">${p.map(([u, f]) => {
      let T = t.docs.filter((b) => b.type === u),
        h = T.length && T.every((b) => b.expires && b.expires < Vt());
      return _`<div class="row"><div class="tile ${T.length && !h ? "green" : "dark"}"><${N} n=${T.length && !h ? "check" : "file"} /></div>
        <div class="grow"><div class="t">${f}</div>
          ${
            T.length
              ? T.map(
                  (
                    b,
                  ) => _`<div class="s ${h ? "red" : ""}"><a href=${`/api/files/${b.file_id}`} target="_blank" rel="noopener">Voir</a> · ${Ue(b.uploaded_at)}${b.expires ? ` \xB7 expire ${Ue(Hn(b.expires))}` : ""}
            ${" \xB7 "}<button class="link" style="background:none;border:0;padding:0;cursor:pointer" onClick=${async () => {
              confirm("Supprimer ce document ?") &&
                (await s(() =>
                  Ce(`/me/documents/${b.id}`, {
                    method: "DELETE",
                  }),
                )) &&
                n();
            }}>Supprimer</button></div>`,
                )
              : _`<div class="s">À déposer</div>`
          }</div>
        <button class="btn small" disabled=${i} onClick=${() =>
          c(u)
            ? o({
                type: u,
                expires: "",
              })
            : l(u)}>${T.length && u !== "contrat" ? "Remplacer" : "Ajouter"}</button></div>`;
    })}</div>
    <label class="card switch"><span>Je suis citoyen(ne) de l'UE (pas de titre de séjour)</span>
      <input type="checkbox" checked=${t.sejour_na} onChange=${async (u) => {
        (await s(() =>
          W("/me/documents/sejour", {
            na: u.target.checked,
          }),
        )) && n();
      }} /></label>
    <div class="s" style="margin:12px 2px">Vos documents sont chiffrés et visibles uniquement par la direction et la RH des établissements où vous travaillez. Ils sont supprimés automatiquement après ${t.retention_months} mois sans mission, et vous pouvez tout supprimer à tout moment.</div>
    ${
      t.docs.length > 0 &&
      _`<button class="btn block redo" disabled=${i} onClick=${async () => {
        confirm("Supprimer d\xE9finitivement tout votre dossier ? Cette action est irr\xE9versible.") &&
          (await s(
            () =>
              Ce("/me/documents", {
                method: "DELETE",
              }),
            "Dossier supprim\xE9",
          )) &&
          n();
      }}>Supprimer tout mon dossier</button>`
    }
    ${
      r &&
      _`<${bn} onClose=${() => o(null)}>
      <h3>${t.types[r.type]}</h3>
      <label class="lbl">Date d'expiration</label>
      <input class="input" type="date" value=${r.expires} onInput=${(u) =>
        o({
          ...r,
          expires: u.target.value,
        })} />
      <button class="btn brand block" style="margin-top:16px" disabled=${i || !r.expires} onClick=${() => l(r.type, r.expires)}><${N} n="camera" />Choisir le fichier</button>
    <//>`
    }`;
}
var tt, Dd, kd, Pr, Hd, Fr, Md;
// ---- zd
tt = (t, e, n) => (e ? _`<${ke} error=${e} reload=${n} />` : _`<${Re} />`);
((Dd = (t, e, n) => {
  let i = new Date(`${Vt(t)}T${e}`).getTime();
  return (n && i <= n && (i += 864e5), i);
}),
  (kd = (t) => new Date(t).toTimeString().slice(0, 5)));
Pr = {
  present: ["green", "Pr\xE9sent"],
  pause: ["amber", "En pause"],
  off: ["", "Absent"],
};
((Hd = (t) =>
  _`<span class="badge ${t.complete ? "green" : "amber"}">${t.complete ? "Complet" : `Dossier ${t.count}/${t.total}`}</span>`),
  (Fr = (t) => `${Wn(Ue(Hn(t.date)))} \xB7 ${t.start} \u2013 ${t.end} \xB7 ${t.post}`));
Md = {
  confirmed: ["green", "Confirm\xE9"],
  pending: ["amber", "\xC0 confirmer"],
  waitlist: ["", "Liste d'attente"],
  declined: ["red", "Non"],
  cancelled: ["", "D\xE9sist\xE9"],
};
function No() {
  let t = X.me,
    [e, n] = Q({
      name: t?.user?.name || "",
      estName: "",
      address: "",
    }),
    [i, s] = te(),
    r = (o) => (c) =>
      n({
        ...e,
        [o]: c.target.value,
      });
  return _`<div class="app nonav">
    <${q} kicker="Bienvenue" title="Votre établissement" sub="30 jours d'essai gratuit de l'offre Pro, sans carte bancaire." />
    <label class="lbl">Votre prénom et nom</label><input class="input" value=${e.name} onInput=${r("name")} autocomplete="name" />
    <label class="lbl">Nom de l'établissement</label><input class="input strong" value=${e.estName} onInput=${r("estName")} placeholder="Le Comptoir" />
    <label class="lbl">Adresse</label><input class="input" value=${e.address} onInput=${r("address")} placeholder="12 rue de la Paix, Lyon" autocomplete="street-address" />
    <${Be} hint="Vous pourrez inviter votre équipe juste après."><button class="btn brand block big" disabled=${i || !e.name.trim() || !e.estName.trim()}
      onClick=${async () => {
        (await s(() => W("/setup", e))) && (await ot(), he("/"));
      }}>Créer mon établissement</button><//>
    ${t?.est && _`<button class="btn block" style="margin-top:16px" onClick=${() => he("/")}>Annuler</button>`}
  </div>`;
}
function Jd() {
  let t = X.me,
    e = Gn(t),
    [n, i] = te(),
    s = (o, c, l, p = "dark") =>
      _`<a class="card" href=${o} style="text-decoration:none;margin:0"><div class="tile ${p}"><${N} n=${c} /></div><div class="t" style="margin-top:10px">${l}</div></a>`,
    r = async () => {
      if (!t.member.has_pin)
        return me(
          "D\xE9finissez d'abord votre code PIN dans Mon profil : il sert \xE0 quitter le mode tablette.",
          !0,
        );
      confirm(
        "Passer cet appareil en tablette partag\xE9e ? Votre session sera ferm\xE9e sur cet appareil.",
      ) &&
        (await i(() => W("/tablet/enable"))) &&
        ((location.hash = "#/"), location.reload());
    };
  return _`
    <${q} backTo="/" title=${t.est.name} sub=${`${ht[t.member.role]} \xB7 offre ${t.est.plan === "pro" ? "Pro" : "Essentiel"}${t.est.sub_status === "trial" ? ` \xB7 essai jusqu'au ${Ue(t.est.trial_ends)}` : ""}`} />
    <div class="grid2">
      ${e && s("#/hygiene", "thermo", "Hygi\xE8ne", "brand")}
      ${s("#/equipe", "users", "\xC9quipe", "blue")}
      ${s("#/infos", "info", "Infos du jour", "green")}
      ${s("#/modeles", "list", "Checklists")}
      ${e && s("#/depointages", "clock", "D\xE9pointages")}
      ${e && s("#/heures", "calendar", "Heures")}
      ${s("#/conges", "sun", "Cong\xE9s", "green")}
      ${t.est.settings.points_enabled && s("#/classement", "trophy", "Classement", "amber")}
      ${e && s("#/extras", "userplus", "Extras", "brand")}
      ${s("#/historique", "file", "Historique")}
    </div>
    <div class="card flush" style="margin-top:16px">
      <button class="row" style=${Ur} disabled=${n} onClick=${r}><${N} n="tablet" /><div class="grow t">Mode tablette partagée</div><${N} n="chev" /></button>
      <a class="row" href="#/notifications"><${N} n="bell" /><div class="grow t">Notifications${t.unread ? ` (${t.unread})` : ""}</div><${N} n="chev" /></a>
      <a class="row" href="#/reglages"><${N} n="gear" /><div class="grow t">Réglages</div><${N} n="chev" /></a>
      ${t.member.role === "owner" && _`<a class="row" href="#/abonnement"><${N} n="card" /><div class="grow t">Abonnement</div><${N} n="chev" /></a>`}
      <a class="row" href="#/moi"><${N} n="user" /><div class="grow t">Mon profil</div><${N} n="chev" /></a>
    </div>`;
}
function Cf() {
  let { data: t, reload: e } = Z("/punch/me"),
    [n, i] = te();
  if (!t || !t.pro || !t.phone_punch) return null;
  let s = async (o) => {
      let c = await new Promise((p) => {
          if (!navigator.geolocation) return p(null);
          navigator.geolocation.getCurrentPosition(
            (u) => p(u.coords),
            () => p(null),
            {
              enableHighAccuracy: !0,
              timeout: 1e4,
            },
          );
        }),
        l = await i(() =>
          W("/punch", {
            action: o,
            lat: c?.latitude,
            lng: c?.longitude,
          }),
        );
      l && (me(l.message), e());
    },
    r = t.open;
  return _`<div class="card"><h3>Pointage</h3>
    <div class="s" style="margin-bottom:12px">${r ? `${r.break_start ? "En pause" : "Point\xE9(e)"} depuis ${z(r.break_start || r.in_at)} \xB7 ${Xt(Date.now() - r.in_at - r.break_min * 6e4)} travaill\xE9es` : "Pas encore point\xE9(e)"}</div>
    ${
      r
        ? _`<div class="split"><button class="btn" disabled=${n} onClick=${() => s("break")}>${r.break_start ? "Fin de pause" : "Pause"}</button>
        <button class="btn dark" disabled=${n} onClick=${() => s("out")}>Départ</button></div>`
        : _`<button class="btn green block" disabled=${n} onClick=${() => s("in")}><${N} n="clock" />Pointer mon arrivée</button>`
    }
  </div>`;
}
function qd() {
  let t = X.me,
    [e, n] = Q(localStorage.getItem(Ro) || "auto"),
    i = (T) => {
      (n(T),
        T === "auto" ? localStorage.removeItem(Ro) : localStorage.setItem(Ro, T),
        (document.documentElement.dataset.theme =
          T === "auto" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : T));
    },
    [s, r] = Q(t.user?.name || ""),
    [o, c] = Q(""),
    [l, p] = te(),
    u = vo().get("nom"),
    f = async () => {
      (await W("/auth/logout").catch(() => {}), (location.hash = "#/"), location.reload());
    };
  return _`
    <${q} title=${t.member.role === "extra" ? "Profil" : "Mon profil"} backTo=${Ke(t) ? "/menu" : void 0} sub=${`${ht[t.member.role]} \xB7 ${t.est.name}`} />
    ${t.member.role !== "hr" && _`<${Cf} />`}
    ${
      inShift(t) &&
      _`<div class="card flush">
      <a class="row" href="#/demandes"><${N} n="bell" /><div class="grow t">Demandes de mission</div><${N} n="chev" /></a>
      <a class="row" href="#/missions"><${N} n="calendar" /><div class="grow t">Mes missions</div><${N} n="chev" /></a>
      <a class="row" href="#/documents"><${N} n="file" /><div class="grow t">Mes documents</div><${N} n="chev" /></a>
    </div>`
    }
    ${
      t.member.role !== "hr" &&
      _`<div class="card flush">
      ${Gn(t) && _`<a class="row" href="#/mes-heures"><${N} n="calendar" /><div class="grow t">Mes heures</div><${N} n="chev" /></a>`}
      ${t.member.role !== "extra" && _`<a class="row" href="#/conges"><${N} n="sun" /><div class="grow t">Mes congés</div><${N} n="chev" /></a>`}
      ${t.est.settings.points_enabled && ["employee", "extra"].includes(t.member.role) && _`<a class="row" href="#/classement"><${N} n="trophy" /><div class="grow t">Points et classement</div><${N} n="chev" /></a>`}
    </div>`
    }
    <div class="card" style=${u && !t.user.name ? "border:2px solid var(--brand)" : ""}><label class="lbl" style="margin-top:0">Prénom et nom</label>
      <div style="display:flex;gap:8px"><input class="input" value=${s} onInput=${(T) => r(T.target.value)} autocomplete="name" />
        <button class="btn dark" disabled=${l || !s.trim() || s === t.user.name} onClick=${async () => {
          (await p(
            () =>
              W("/profile", {
                name: s,
              }),
            "Nom enregistr\xE9",
          )) && ot();
        }}>OK</button></div>
      <div class="s" style="margin-top:6px">${t.user.phone}</div></div>
    ${
      t.member.role !== "hr" &&
      _`<div class="card"><label class="lbl" style="margin-top:0">Code PIN de la tablette · ${t.member.has_pin ? "d\xE9fini" : "\xE0 d\xE9finir"}</label>
      <div style="display:flex;gap:8px"><input class="input" type="password" inputmode="numeric" maxlength="4" placeholder="4 chiffres" value=${o} onInput=${(T) => c(T.target.value.replace(/\D/g, ""))} aria-label="Nouveau code PIN" />
        <button class="btn dark" disabled=${l || o.length !== 4} onClick=${async () => {
          (await p(
            () =>
              W("/me/pin", {
                pin: o,
              }),
            "Code PIN enregistr\xE9",
          )) && (c(""), ot());
        }}>OK</button></div></div>`
    }
    <div class="card"><label class="lbl" style="margin-top:0">Apparence</label>
      <div style="margin-bottom:-14px"><${Lt} value=${e} onChange=${i} options=${[
        {
          v: "auto",
          l: "Auto",
        },
        {
          v: "light",
          l: "Clair",
        },
        {
          v: "dark",
          l: "Sombre",
        },
      ]} /></div></div>
    <div class="card flush">
      <button class="row" style=${Ur} disabled=${l} onClick=${() => p(() => md(), "Notifications activ\xE9es")}><${N} n="bell" /><div class="grow t">Activer les notifications sur cet appareil</div></button>
      <a class="row" href="#/notifications"><${N} n="list" /><div class="grow t">Mes notifications${t.unread ? ` (${t.unread})` : ""}</div><${N} n="chev" /></a>
      ${t.memberships
        .filter((T) => T.est_id !== t.est.id)
        .map(
          (T) => _`<button class="row" style=${Ur}
        onClick=${async () => {
          (await p(() =>
            W("/switch", {
              est_id: T.est_id,
            }),
          )) && (await ot(), he("/"));
        }}><${N} n="swap" /><div class="grow"><div class="t">Passer à ${T.name}</div><div class="s">${ht[T.role]}</div></div></button>`,
        )}
      ${t.member.role !== "extra" && _`<a class="row" href="#/creer"><${N} n="plus" /><div class="grow t">Créer un autre établissement</div></a>`}
      <button class="row" style=${`${Ur};border-bottom:0;color:var(--red)`} onClick=${f}><${N} n="logout" /><div class="grow t">Se déconnecter</div></button>
    </div>`;
}
function Zd() {
  let { data: t, error: e, reload: n } = Z("/notifications");
  return (
    ge(() => {
      t?.some((i) => !i.read) &&
        W("/notifications/read")
          .then(ot)
          .catch(() => {});
    }, [t]),
    t
      ? _`<div class="app nonav" style="padding:0">
    <${q} close title="Notifications" />
    ${
      t.length
        ? _`<div class="card flush">${t.map(
            (
              i,
            ) => _`<a class="row" href=${(i.url || "/#/").replace(/^\//, "")} style=${i.read ? "" : "background:var(--brand-50)"}>
      <div class="grow"><div class="t">${i.title}</div><div class="s">${i.body}</div></div><span class="s">${jt(i.at)}</span></a>`,
          )}</div>`
        : _`<div class="card empty">Aucune notification.</div>`
    }
  </div>`
      : e
        ? _`<${ke} error=${e} reload=${n} />`
        : _`<${Re} />`
  );
}
function eu() {
  let { data: t, error: e, reload: n } = Z("/settings"),
    [i, s] = Q(null),
    [r, o] = te();
  if (
    (ge(() => {
      t &&
        s({
          ...t,
          posts: t.settings.posts.join(", "),
          suppliers: t.settings.suppliers.join(", "),
        });
    }, [t]),
    !i)
  )
    return e ? _`<${ke} error=${e} reload=${n} />` : _`<${Re} />`;
  let c = i.settings,
    l = (g, $) =>
      s({
        ...i,
        settings: {
          ...c,
          [g]: $,
        },
      }),
    p = (g, $, y) =>
      _`<label class="switch"><span>${$}</span><span style="display:flex;gap:6px;align-items:center"><input class="input" type="number" min="0" style="width:84px" value=${c[g]} onInput=${(G) => l(g, Number(G.target.value))} />${y}</span></label>`,
    u = (g, $, y) =>
      _`<label class="switch"><span>${$}${y && _`<div class="s">${y}</div>`}</span><input type="checkbox" checked=${!!c[g]} onChange=${(G) => l(g, G.target.checked)} /></label>`,
    f = (g) =>
      g
        .split(",")
        .map(($) => $.trim())
        .filter(Boolean),
    T = async () => {
      let g = {
        ...i,
        settings: {
          ...c,
          posts: f(i.posts),
          suppliers: f(i.suppliers),
        },
      };
      (await o(
        () =>
          Ce("/settings", {
            method: "PUT",
            body: g,
          }),
        "R\xE9glages enregistr\xE9s",
      )) && ot();
    },
    h = () =>
      navigator.geolocation?.getCurrentPosition(
        (g) => {
          (s({
            ...i,
            lat: g.coords.latitude,
            lng: g.coords.longitude,
          }),
            me("Position relev\xE9e : pensez \xE0 enregistrer"));
        },
        () => me("Localisation refus\xE9e", !0),
        {
          enableHighAccuracy: !0,
        },
      ),
    b = (g, $) => (y) =>
      l(
        "services",
        c.services.map((G, ce) =>
          ce === g
            ? {
                ...G,
                [$]: y.target.value,
              }
            : G,
        ),
      );
  return _`<div class="app nonav" style="padding:0">
    <${q} backTo="/menu" title="Réglages" />
    <label class="lbl">Établissement</label>
    <input class="input" value=${i.name} onInput=${(g) =>
      s({
        ...i,
        name: g.target.value,
      })} aria-label="Nom" />
    <input class="input" style="margin-top:8px" value=${i.address} onInput=${(g) =>
      s({
        ...i,
        address: g.target.value,
      })} aria-label="Adresse" placeholder="Adresse" />
    <label class="lbl">Services</label>
    <div class="card flush">${c.services.map(
      (g, $) => _`<div class="switch"><b>${g.name}</b><span style="display:flex;gap:6px">
      <input class="input" type="time" style="width:110px" value=${g.start} aria-label=${`D\xE9but ${g.name}`} onInput=${b($, "start")} />
      <input class="input" type="time" style="width:110px" value=${g.end} aria-label=${`Fin ${g.name}`} onInput=${b($, "end")} /></span></div>`,
    )}</div>
    <label class="lbl">Postes (séparés par des virgules)</label><input class="input" value=${i.posts} onInput=${(
      g,
    ) =>
      s({
        ...i,
        posts: g.target.value,
      })} />
    <label class="lbl">Fournisseurs</label><input class="input" value=${i.suppliers} onInput=${(g) =>
      s({
        ...i,
        suppliers: g.target.value,
      })} />
    <label class="lbl">Pointage</label>
    <div class="card flush">
      ${u("phone_punch", "Pointage depuis le t\xE9l\xE9phone", "Sinon uniquement sur la tablette")}
      <label class="switch"><span>Exiger d'être sur place<div class="s">Position GPS ou Wi-Fi de l'établissement · ${i.lat != null ? "position enregistr\xE9e" : "aucune position enregistr\xE9e"}</div></span><input type="checkbox" checked=${i.geo_required} onChange=${(
        g,
      ) =>
        s({
          ...i,
          geo_required: g.target.checked,
        })} /></label>
      <div class="switch"><button class="btn small" onClick=${h}>Je suis dans l'établissement</button>
        <span style="display:flex;gap:6px;align-items:center"><input class="input" type="number" style="width:84px" value=${i.radius_m} onInput=${(
          g,
        ) =>
          s({
            ...i,
            radius_m: g.target.value,
          })} aria-label="Rayon en mètres" />m</span></div>
      <div class="switch"><span>Wi-Fi de l'établissement<div class="s">${i.wifi ? (i.on_wifi ? "Enregistr\xE9 \xB7 vous y \xEAtes connect\xE9" : "Enregistr\xE9") : "Aucun Wi-Fi enregistr\xE9"}</div></span>
        <button class="btn small" disabled=${r} onClick=${async () => {
          (await o(() => W("/settings/wifi", {}), "Wi-Fi enregistr\xE9")) && n();
        }}>${i.wifi && i.on_wifi ? "Mettre \xE0 jour" : "J'y suis connect\xE9"}</button></div>
      ${
        i.wifi &&
        _`<div class="switch"><span class="s">Pour retirer le Wi-Fi enregistré</span><button class="btn small" disabled=${r} onClick=${async () => {
          (await o(
            () =>
              W("/settings/wifi", {
                clear: !0,
              }),
            "Wi-Fi retir\xE9",
          )) && n();
        }}>Retirer</button></div>`
      }
      ${p("break_auto_min", "Pause d\xE9duite automatiquement", "min")}
      ${p("break_auto_after_h", "\u2026 au-del\xE0 de", "h")}
      ${p("forget_reminder_min", "Rappel d\u2019oubli de d\xE9pointage apr\xE8s la fin du service", "min")}
      ${p("forget_alert_min", "Alerte au manager apr\xE8s", "min")}
    </div>
    <label class="lbl">Checklists et motivation</label>
    <div class="card flush">
      ${u("anti_rush", "D\xE9lai minimum entre deux t\xE2ches", "On ne peut pas tout cocher d'un coup. Chaque point peut avoir sa dur\xE9e dans le mod\xE8le.")}
      ${c.anti_rush && p("task_min_sec", "D\xE9lai par d\xE9faut", "s")}
      ${u("points_enabled", "Points et classement du mois", "1 t\xE2che faite = 1 point, gagnant annonc\xE9 le 1er du mois")}
    </div>
    <label class="lbl">Heures suppl\xE9mentaires</label>
    <div class="card flush">
      ${p("contract_hours", "Contrat par d\xE9faut", "h / sem.")}
      ${p("overtime_warn_h", "En orange \xE0 partir de", "h / mois")}
      ${p("overtime_alert_h", "En rouge \xE0 partir de", "h / mois")}
    </div>
    <label class="lbl">Extras</label>
    <div class="card flush">
      ${u("auto_accept_first_yes", "Le premier \xAB Oui \xBB est confirm\xE9 automatiquement", "Sinon vous confirmez vous-m\xEAme")}
      ${u("block_incomplete", "Bloquer les extras au dossier incomplet")}
      ${p("favorites_delay_min", "Favoris seuls pendant", "min")}
    </div>
    <${Be}><button class="btn brand block big" disabled=${r} onClick=${T}>Enregistrer</button><//>
  </div>`;
}
function Ao() {
  let t = X.me,
    e = t.est,
    [n, i] = te(),
    [s, r] = Q(t.est.wanted_period === "year" ? "year" : "month");
  ge(() => {
    vo().get("ok") && (me("Abonnement activ\xE9, merci !"), ot());
  }, []);
  let o = t.member.role === "owner",
    c = ["active", "trialing", "past_due"].includes(e.sub_status),
    l = async (T) => {
      let h = await i(() =>
        W("/billing/checkout", {
          plan: T,
          period: s,
        }),
      );
      h && (location.href = h.url);
    },
    p = async () => {
      let T = await i(() => W("/billing/portal"));
      T && (location.href = T.url);
    },
    u =
      e.sub_status === "trial"
        ? e.plan
          ? `Essai gratuit jusqu'au ${Yt(e.trial_ends)}`
          : "Essai gratuit termin\xE9"
        : {
            active: "Abonnement actif",
            trialing: "Abonnement actif (essai)",
            past_due: "Paiement en retard",
            canceled: "Abonnement r\xE9sili\xE9",
          }[e.sub_status] || e.sub_status,
    f = (T, h, b) => _`<div class="card" style=${(c ? e.plan : e.wanted_plan) === T ? "border:2px solid var(--brand)" : ""}>
    <div style="display:flex;justify-content:space-between;align-items:baseline"><h3>${T === "pro" ? "Pro" : "Essentiel"}</h3>
      ${s === "year" ? _`<b style="font-size:22px">${h * 10} €<small class="s"> HT / an</small></b>` : _`<b style="font-size:22px">${h} €<small class="s"> HT / mois</small></b>`}</div>
    ${s === "year" && _`<div class="s green">2 mois offerts, soit ${h} € HT / mois sur 10 mois</div>`}
    <ul class="s" style="padding-left:18px;margin:8px 0 14px">${b.map((g) => _`<li>${g}</li>`)}</ul>
    ${o && t.stripe && !c && _`<button class="btn ${T === "pro" ? "brand" : "dark"} block" disabled=${n} onClick=${() => l(T)}>Choisir ${T === "pro" ? "Pro" : "Essentiel"}</button>`}
  </div>`;
  return _`
    <${q} backTo=${e.plan ? "/menu" : void 0} title="Abonnement" sub=${u} />
    ${!e.plan && _`<div class="note" style="margin-bottom:12px">${o ? "L'essai ou l'abonnement est termin\xE9 : choisissez une offre pour continuer. Vos donn\xE9es sont conserv\xE9es." : "L'abonnement de l'\xE9tablissement est termin\xE9. Pr\xE9venez le propri\xE9taire."}</div>`}
    ${
      !c &&
      _`<${Lt} value=${s} onChange=${r} options=${[
        {
          v: "month",
          l: "Mensuel",
        },
        {
          v: "year",
          l: "Annuel \xB7 2 mois offerts",
        },
      ]} />`
    }
    ${f("essentiel", 39, ["T\xE2ches et checklists", "Incidents en 3 touches", "Passation de service", "Infos du jour", "Historique et notifications"])}
    ${f("pro", 69, ["Tout l'Essentiel", "Pointage (tablette et t\xE9l\xE9phone)", "Hygi\xE8ne HACCP et export PDF", "Module Extras : dossiers, vivier, demandes de dispo"])}
    <div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline"><h3>Groupe</h3><b>Sur devis</b></div>
      <ul class="s" style="padding-left:18px;margin:8px 0 14px"><li>Tout le Pro</li><li>Plusieurs établissements, vue consolidée</li><li>Accompagnement</li></ul>
      ${t.contact && _`<a class="btn block" href=${`mailto:${t.contact}?subject=${encodeURIComponent("Rushly Groupe")}`}>Nous contacter</a>`}</div>
    ${o && !t.stripe && _`<div class="s">Le paiement en ligne sera bientôt disponible.</div>`}
    ${o && c && _`<button class="btn block" disabled=${n} onClick=${p}><${N} n="card" />Gérer le paiement et les factures</button>`}
    ${!e.plan && _`<button class="btn block" style="margin-top:12px" onClick=${() => he("/moi")}>Mon profil</button>`}`;
}
var Ur, Ro;
// ---- tu
Ur = "width:100%;background:none;border-left:0;border-right:0;border-top:0;text-align:left;cursor:pointer";
Ro = "rush-theme";
function su(t, e = ru) {
  for (let [n, i] of e) {
    let s = wr(n, t);
    if (s) return [i, s, n];
  }
  return [null, null, null];
}
function Df({ path: t }) {
  let { actor: e } = X;
  if (
    (ge(() => {
      if (!e) return;
      let s = setTimeout(() => {
        (_t({
          actor: null,
        }),
          he("/"));
      }, e.until - Date.now());
      return () => clearTimeout(s);
    }, [e]),
    !e || t === "/" || !X.me.member)
  )
    return _`<${So} />`;
  let [n, i] = su(
    t,
    ru.filter(([s]) => xf.includes(s)),
  );
  return n
    ? _`<div class="app">
    <div class="card dark" style="display:flex;align-items:center;gap:10px"><${N} n="user" /><b style="flex:1">${e.name}</b>
      <button class="btn small" onClick=${() => {
        (_t({
          actor: null,
        }),
          he("/"));
      }}>Terminer</button></div>
    <${n} ...${i} /></div>`
    : _`<${So} />`;
}
function kf() {
  let { me: t, actor: e } = Ed(),
    n = fd();
  ge(() => {
    document.title = pageTitle(n, t);
  }, [n, t]);
  if (
    (ge(() => {
      ot().catch(() =>
        _t({
          me: {
            user: null,
          },
        }),
      );
    }, [e?.token]),
    // Extra : l'écran de service s'ouvre et se ferme tout seul, sans recharger la page
    ge(() => {
      if (t?.tablet || t?.member?.role !== "extra") return;
      let f = () => document.hidden || ot().catch(() => {}),
        T = setInterval(f, 3e4);
      document.addEventListener("visibilitychange", f);
      return () => {
        (clearInterval(T), document.removeEventListener("visibilitychange", f));
      };
    }, [t?.tablet, t?.member?.role]),
    ge(() => {
      _t({
        onSignalDone: t?.tablet
          ? () => {
              (_t({
                actor: null,
              }),
                he("/"));
            }
          : null,
      });
    }, [t?.tablet]),
    !t)
  )
    return _`<${Re} />`;
  if (t.tablet) return _`<${Df} path=${n} /><${hn} />`;
  let i = wr("/rejoindre/:token", n);
  if (i) return _`<${Join} token=${i.token} key=${i.token} /><${hn} />`;
  if (!t.est || !t.member)
    return t.user || n.startsWith("/inscription") ? _`<${SignUp} path=${n.startsWith("/inscription") ? n : "/inscription"} /><${hn} />` : _`<${Login} /><${hn} />`;
  if (n === "/creer") return _`<${No} /><${hn} />`;
  // Un extra en service a l'application d'un employé ; hors service, ses demandes, missions et documents
  let s = inShift(t) ? "employee" : t.member.role;
  if (!t.est.plan && !["/moi", "/abonnement"].includes(n.split("?")[0]))
    return _`<div class="app"><${Ao} /></div><${hn} />`;
  let r = (nu[s === "owner" ? "manager" : s] || nu.employee)(Gn(t)),
    [o, c] = n === "/" ? [iu[s], {}] : su(n);
  let closed = s === "extra" && SERVICE_SCREENS.some((f) => n.startsWith(f)); // écran de service refermé : retour à l'accueil
  (!o || closed) && ((o = iu[s]), (c = {}));
  let l = closed ? "/" : n.split("?")[0],
    p = r.some((f) => f.to === l),
    u = ["owner", "manager", "employee"].includes(s);
  return _`
    <div class="app">
      <${o} ...${c} />
    </div>
    ${p && u && l !== "/signaler" && _`<${hd} />`}
    ${p && _`<${_d} items=${r} path=${l} />`}
    <${hn} />`;
}
var nu, iu, ru, xf;
// Titre de l'onglet, propre à chaque écran (historique, favoris). Les pages publiques ont aussi le leur côté serveur,
// pour Google : server/pages.json.
const TITLES = {
  "/taches": "Tâches", "/checklist": "Checklist", "/tache": "Nouvelle tâche", "/modeles": "Modèles de checklists", "/modele": "Modèle de checklist",
  "/signaler": "Signaler un incident", "/incidents": "Incidents", "/passation": "Passation", "/passation/rediger": "Rédiger la passation", "/infos": "Infos du jour",
  "/historique": "Historique", "/hygiene": "Hygiène HACCP", "/reception": "Réception de marchandises", "/depointages": "Dépointages à valider", "/heures": "Heures de l'équipe",
  "/mes-heures": "Mes heures", "/conges": "Congés", "/classement": "Points et classement", "/equipe": "Équipe", "/extras": "Extras", "/extras/dispo": "Demander un extra",
  "/extras/demande": "Demande d'extra", "/messages": "Messages", "/demandes": "Demandes de mission", "/missions": "Mes missions", "/documents": "Mes documents", "/menu": "Menu",
  "/moi": "Mon profil", "/notifications": "Notifications", "/reglages": "Réglages", "/abonnement": "Abonnement", "/creer": "Créer un établissement",
  "/inscription": "Créer un compte", "/connexion": "Connexion", "/rejoindre": "Rejoindre une équipe",
};
const SIGNUP_TITLES = {
  gerant: "Compte gérant", manager: "Compte manager", employe: "Compte employé", extra: "Compte extra",
  equipe: "Rejoindre une équipe", tarif: "Choisir une offre", etablissement: "Créer un établissement", telephone: "Recevoir mon code",
};
function pageTitle(path, me) {
  let p = path.split("?")[0].split("/").filter(Boolean);
  if (me?.tablet) return "Tablette · Rushly";
  if (me && !me.member && !["inscription", "rejoindre"].includes(p[0])) p = [me.user ? "inscription" : "connexion"];
  if (p[0] === "inscription" && p[1]) return `${SIGNUP_TITLES[p[2]] || SIGNUP_TITLES[p[1]] || "Créer un compte"} · Rushly`;
  let t = TITLES["/" + p.slice(0, 2).join("/")] || TITLES["/" + p[0]] || (me?.member?.role === "extra" && !inShift(me) ? "Demandes de mission" : "Accueil");
  return `${t} · ${me?.est?.name && me.member && p[0] !== "rejoindre" ? `${me.est.name} · ` : ""}Rushly`;
}
const SERVICE_SCREENS = ["/taches", "/checklist/", "/incidents", "/passation", "/infos", "/hygiene", "/reception"];
// ---- ou
((nu = {
  manager: (t) => [
    {
      to: "/",
      icon: "home",
      label: "Accueil",
    },
    {
      to: "/taches",
      icon: "tasks",
      label: "T\xE2ches",
    },
    {
      to: "/incidents",
      icon: "alert",
      label: "Incidents",
    },
    {
      to: "/passation",
      icon: "swap",
      label: "Passation",
    },
    t
      ? {
          to: "/extras",
          icon: "userplus",
          label: "Extras",
        }
      : {
          to: "/menu",
          icon: "gear",
          label: "Menu",
        },
  ],
  employee: () => [
    {
      to: "/",
      icon: "home",
      label: "Accueil",
    },
    {
      to: "/taches",
      icon: "tasks",
      label: "T\xE2ches",
    },
    {
      to: "/incidents",
      icon: "alert",
      label: "Incidents",
    },
    {
      to: "/passation",
      icon: "swap",
      label: "Passation",
    },
    {
      to: "/moi",
      icon: "user",
      label: "Moi",
    },
  ],
  extra: () => [
    {
      to: "/",
      icon: "bell",
      label: "Demandes",
    },
    {
      to: "/missions",
      icon: "calendar",
      label: "Missions",
    },
    {
      to: "/documents",
      icon: "file",
      label: "Documents",
    },
    {
      to: "/moi",
      icon: "user",
      label: "Profil",
    },
  ],
  hr: () => [
    {
      to: "/",
      icon: "userplus",
      label: "Extras",
    },
    {
      to: "/moi",
      icon: "user",
      label: "Profil",
    },
  ],
}),
  (iu = {
    owner: Mr,
    manager: Mr,
    employee: Mr,
    extra: $o,
    hr: yo,
  }),
  (ru = [
    ["/taches", gd],
    ["/checklist/:id", vd],
    ["/tache/nouvelle", Id],
    ["/modeles", yd],
    ["/modele/:id", $d],
    ["/signaler", Rd],
    ["/incidents", Ld],
    ["/incidents/:id", Nd],
    ["/passation", Ad],
    ["/passation/rediger", wd],
    ["/infos", Cd],
    ["/historique", Od],
    ["/hygiene", Pd],
    ["/reception", Fd],
    ["/depointages", Ud],
    ["/heures", HoursPage],
    ["/mes-heures", MyHoursPage],
    ["/conges", LeavesPage],
    ["/classement", LeaderboardPage],
    ["/equipe", Qd],
    ["/extras", yo],
    ["/extras/dispo", Wd],
    ["/extras/demande/:id", Gd],
    ["/extras/:id", jd],
    ["/messages", Yd],
    ["/messages/:thread", Vd],
    ["/demandes", $o],
    ["/missions", Xd],
    ["/documents", Kd],
    ["/menu", Jd],
    ["/moi", qd],
    ["/notifications", Zd],
    ["/reglages", eu],
    ["/abonnement", Ao],
    ["/creer", No],
  ]),
  (xf = ["/taches", "/checklist/:id", "/signaler", "/incidents/:id"]));
_o(_`<${kf} />`, document.getElementById("app"));
"serviceWorker" in navigator && navigator.serviceWorker.register("/sw.js").catch(() => {});

// Pour client/features.js
export {
  _ as html, Q as useState, ge as useEffect, Z as useApi, te as useAction, W as post, Ce as api, me as toast, he as go, q as Header,
  N as Icon, Re as Loading, ke as ErrorBox, X as store, Ke as isManager, Vt as isoDate, Ue as shortDate, Xt as dur, z as hhmm,
  Lt as Segmented, et as Choices, Be as Footer, at as Avatar, bn as Sheet, Cr as Progress, Gn as isPro, vo as getQuery, ot as refreshMe, ht as ROLE_LABELS, md as enableNotifications, _n as useRef,
};
