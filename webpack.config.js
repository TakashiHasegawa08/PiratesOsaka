const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const CopyWebpackPlugin = require("copy-webpack-plugin");
const TerserPlugin = require("terser-webpack-plugin");
const webpack = require("webpack");

require("dotenv").config({
  path: path.resolve(__dirname, `.env.${process.env.NODE_ENV || "local"}`),
});

const isDev = process.env.NODE_ENV !== "production";

const mainConfig = {
  mode: isDev ? "development" : "production",
  devtool: isDev ? "source-map" : false,
  entry: {
    main: "./src/index.js",
  },
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "[name].[contenthash].js",
    publicPath: process.env.PUBLIC_PATH || "/",
    // ビルドのたびに dist を空にする（t-hase サイトの出力 dist/t-hase は残す）
    clean: { keep: /^t-hase[\\/]/ },
  },
  module: {
    rules: [
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: {
          loader: "babel-loader",
          options: {
            presets: ["@babel/preset-env", "@babel/preset-react"],
          },
        },
      },
      {
        test: /\.css$/,
        use: [
          isDev ? "style-loader" : MiniCssExtractPlugin.loader,
          "css-loader",
          "postcss-loader",
        ],
      },
      {
        test: /\.scss$/,
        use: [
          isDev ? "style-loader" : MiniCssExtractPlugin.loader,
          "css-loader",
          "sass-loader",
        ],
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: "./public/index.html",
    }),
    ...(isDev
      ? []
      : [
          new MiniCssExtractPlugin({
            filename: "styles.[contenthash].css",
          }),
        ]),
    new CopyWebpackPlugin({
      patterns: [
        {
          from: path.resolve(__dirname, "public"),
          to: path.resolve(__dirname, "dist"),
          globOptions: {
            ignore: ["**/index.html", "**/.DS_Store"],
            dot: true, // public/sounds/.htaccess（CORS設定）もコピーする
          },
        },
      ],
    }),
    new webpack.DefinePlugin({
      "process.env.REACT_APP_API_BASE_URL": JSON.stringify(
        process.env.REACT_APP_API_BASE_URL
      ),
      "process.env.PUBLIC_PATH": JSON.stringify(process.env.PUBLIC_PATH),
    }),
  ],
  optimization: {
    splitChunks: {
      chunks: "all",
      name: false,
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: "vendors",
          chunks: "all",
        },
      },
    },
    runtimeChunk: "single",
    minimize: !isDev,
    minimizer: [new TerserPlugin()],
  },
  devServer: {
    historyApiFallback: true,
    static: {
      directory: path.join(__dirname, "dist"),
    },
    compress: true,
    port: 3000,
    hot: true, // ← HMRを有効に
    proxy: isDev
      ? [
          {
            context: ["/wp-json"],
            target: "http://localhost:10028",
            secure: false,
            changeOrigin: true,
          },
        ]
      : [],
  },
  resolve: {
    modules: ["node_modules"],
  },
};

// ------------------------------------------------------------
// t-hase.p-o.ltd（個人サイト）用の設定
//   npm run build        … メイン → t-hase の順にビルド（dist/t-hase に出力）
//   npm run start:thase  … t-hase だけをローカル確認（port 3001）
// ------------------------------------------------------------
// 検索エンジンと SNS のために、ページごとに専用の HTML を書き出す。
// タイトルや説明文は src/t-hase/data/seo.js、URL の振り分けは public-thase/.htaccess
const { SITE, SEO_PAGES } = require("./src/t-hase/data/seo");

// 検索エンジンにだけ伝える本人の情報（構造化データ。画面には出ない）
//   THASE などの別表記は、ここの alternateName にだけ入れる
const thaseJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      url: `${SITE}/`,
      name: "T.HASE",
      inLanguage: "ja",
      publisher: { "@id": `${SITE}/#person` },
    },
    {
      "@type": "Person",
      "@id": `${SITE}/#person`,
      name: "T.HASE",
      alternateName: ["ティーハセ", "T_HASE", "THASE"],
      url: `${SITE}/`,
      image: `${SITE}/img/ogp/ogp_thase.jpg`,
      jobTitle: "株式会社PO 代表",
      worksFor: { "@type": "Organization", name: "株式会社PO", url: "https://p-o.ltd/" },
      knowsAbout: ["作詞", "作曲", "編曲", "イラストレーション", "Webサイト制作", "アプリ制作"],
    },
  ],
});

const thasePages = [
  ...SEO_PAGES.map((page) => ({
    ...page,
    url: SITE + page.path,
    canonical: true,
    jsonLd: ["/", "/personality"].includes(page.path) ? thaseJsonLd : "",
  })),
  // ブログ記事と、存在しない URL 用。正式な URL は開いたあとに components/Seo.js が入れる
  {
    ...SEO_PAGES.find((page) => page.path === "/blog"),
    filename: "fallback.html",
    title: "T.HASE",
    description: "T.HASE（ティーハセ）の公式サイト。",
    url: `${SITE}/`,
    canonical: false,
    jsonLd: "",
  },
];

const thaseConfig = (argv) => {
  const dev = argv.mode !== "production";
  return {
    name: "thase",
    mode: dev ? "development" : "production",
    devtool: dev ? "source-map" : false,
    entry: { main: "./src/t-hase/index.js" },
    output: {
      path: path.resolve(__dirname, "dist/t-hase"),
      filename: "[name].[contenthash].js",
      publicPath: "/",
      clean: true,
    },
    module: {
      rules: [
        {
          test: /\.js$/,
          exclude: /node_modules/,
          use: {
            loader: "babel-loader",
            options: { presets: ["@babel/preset-env", "@babel/preset-react"] },
          },
        },
        {
          test: /\.s?css$/,
          use: [
            dev ? "style-loader" : MiniCssExtractPlugin.loader,
            "css-loader",
            "sass-loader",
          ],
        },
        {
          // フォント（Archivo）は自前で配信する
          test: /\.woff2?$/,
          type: "asset/resource",
          generator: { filename: "fonts/[name].[contenthash:8][ext]" },
        },
      ],
    },
    plugins: [
      ...thasePages.map(
        ({ filename, ...page }) =>
          new HtmlWebpackPlugin({ template: "./public-thase/index.html", filename, page })
      ),
      ...(dev ? [] : [new MiniCssExtractPlugin({ filename: "styles.[contenthash].css" })]),
      new CopyWebpackPlugin({
        patterns: [
          {
            from: path.resolve(__dirname, "public-thase"),
            to: path.resolve(__dirname, "dist/t-hase"),
            // 除外するのはトップの index.html だけ（music-ogp/index.html はコピーする）
            globOptions: {
              ignore: [
                path.resolve(__dirname, "public-thase/index.html").replace(/\\/g, "/"),
                "**/.DS_Store",
              ],
              dot: true,
            },
          },
          {
            // 旧サイトと共通のスクリプト（スクロールで表示）
            from: path.resolve(__dirname, "public/js/scrollFadeIn.js"),
            to: path.resolve(__dirname, "dist/t-hase/js/scrollFadeIn.js"),
          },
        ],
      }),
      new webpack.DefinePlugin({
        // 画像・音源はメインサイト（p-o.ltd）のものを参照する。ローカルでは public/ をそのまま配信
        "process.env.THASE_ASSET_BASE": JSON.stringify(dev ? "" : "https://p-o.ltd"),
      }),
    ],
    optimization: { runtimeChunk: "single", minimize: !dev, minimizer: [new TerserPlugin()] },
    devServer: {
      historyApiFallback: true,
      static: [
        { directory: path.join(__dirname, "public-thase") },
        { directory: path.join(__dirname, "private-thase") }, // 制作中の素材（ビルドには含めない）
        { directory: path.join(__dirname, "public") },
      ],
      port: 3001,
      hot: true,
    },
    resolve: { modules: ["node_modules"] },
  };
};

module.exports = (env = {}, argv = {}) =>
  env.target === "thase" ? thaseConfig(argv) : mainConfig;
