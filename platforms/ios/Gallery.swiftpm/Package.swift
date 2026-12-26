// swift-tools-version: 6.0
import AppleProductTypes
import PackageDescription

// Local viewer for the EasyUI components; never shipped. Run it with `pnpm dev:ios`, or open this folder in Xcode.
let package = Package(
    name: "EasyUIGallery",
    platforms: [.iOS(.v17)],
    products: [
        .iOSApplication(
            name: "EasyUIGallery",
            targets: ["EasyUIGallery"],
            bundleIdentifier: "dev.easyui.gallery",
            displayVersion: "1.0",
            bundleVersion: "1",
            supportedDeviceFamilies: [.pad, .phone],
            supportedInterfaceOrientations: [.portrait, .landscapeLeft, .landscapeRight]
        ),
    ],
    dependencies: [.package(name: "EasyUI", path: "..")],
    targets: [
        .executableTarget(
            name: "EasyUIGallery",
            dependencies: [.product(name: "EasyUI", package: "EasyUI")],
            path: "Sources"
        ),
    ],
    swiftLanguageModes: [.v6]
)
